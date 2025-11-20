
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { IELTSAnalysisResult, IELTSTaskType, Attachment, AIProvider } from "../types";

// --- Schemas & Prompts ---

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    wordCount: { type: Type.NUMBER, description: "The accurate word count of the student's essay." },
    transcribedEssay: { type: Type.STRING, description: "The exact transcription of the student's essay. If the input was text, return it as is. If image, transcribe accurately." },
    topic: { type: Type.STRING, description: "The exact topic or question prompt. If user provided none, infer it." },
    overallBand: { type: Type.NUMBER, description: "The overall IELTS band score (0-9), increments of 0.5" },
    taskResponse: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    coherenceCohesion: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    lexicalResource: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    grammaticalRange: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    detailedErrors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          originalText: { type: Type.STRING },
          correction: { type: Type.STRING },
          type: { type: Type.STRING },
          explanation: { type: Type.STRING }
        }
      }
    },
    generalAdvice: { type: Type.STRING },
    improvedVersion: { type: Type.STRING }
  },
  required: ["wordCount", "transcribedEssay", "topic", "overallBand", "taskResponse", "coherenceCohesion", "lexicalResource", "grammaticalRange", "detailedErrors", "generalAdvice", "improvedVersion"]
};

// Plain text schema for non-Gemini models that might need a text instruction
const plainTextSchemaInstruction = `
Return ONLY a valid JSON object. Do not wrap in markdown code blocks. The JSON must strictly match this structure:
{
  "wordCount": number,
  "transcribedEssay": "string",
  "topic": "string",
  "overallBand": number,
  "taskResponse": { "score": number, "strengths": [], "weaknesses": [], "suggestions": [] },
  "coherenceCohesion": { "score": number, "strengths": [], "weaknesses": [], "suggestions": [] },
  "lexicalResource": { "score": number, "strengths": [], "weaknesses": [], "suggestions": [] },
  "grammaticalRange": { "score": number, "strengths": [], "weaknesses": [], "suggestions": [] },
  "detailedErrors": [{ "originalText": "string", "correction": "string", "type": "string", "explanation": "string" }],
  "generalAdvice": "string",
  "improvedVersion": "string (A completely new Band 8.0 Model Answer)"
}
`;

const buildSystemInstruction = (taskType: string) => `
Act as a strict, certified IELTS examiner. 
Task Type: ${taskType}

INSTRUCTIONS:
1. Transcribe the essay accurately if it is an image.
2. Count words strictly. If Task 1 < 150 or Task 2 < 250, penalize Task Response.
3. Evaluate strictly based on official public IELTS writing band descriptors.
4. Identify EVERY single error (Grammar, Vocabulary, Spelling, Punctuation) in 'detailedErrors'.
5. Provide Band Scores (0-9), Strengths, Weaknesses, and Suggestions for all 4 criteria.
6. GENERATE MODEL ANSWER: Write a completely new, Band 8.0 Model Answer for the provided Question/Topic.
   - Identify the 'topic' clearly.
   - Ideally ~280 words for Task 2, ~170 for Task 1.
   - Natural, high-level vocabulary and perfect structure.
`;

// --- Providers Configuration ---

interface ProviderConfig {
  url: string;
  model: string;
  supportsVision: boolean;
}

const PROVIDERS: Record<Exclude<AIProvider, AIProvider.GEMINI>, ProviderConfig> = {
  [AIProvider.OPENAI]: {
    url: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o",
    supportsVision: true
  },
  [AIProvider.DEEPSEEK]: {
    url: "https://api.deepseek.com/chat/completions",
    model: "deepseek-chat",
    supportsVision: false // Standard V3 is text-only usually, unless using generic OSS endpoint
  },
  [AIProvider.GROK]: {
    url: "https://api.x.ai/v1/chat/completions",
    model: "grok-beta",
    supportsVision: true
  },
  [AIProvider.KIMI]: {
    url: "https://api.moonshot.cn/v1/chat/completions",
    model: "moonshot-v1-8k",
    supportsVision: true // Usually supports file upload via API, but here treating as standard chat + base64 might be flaky on some endpoints. We try.
  },
  [AIProvider.QWEN]: {
    url: "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
    model: "qwen-plus",
    supportsVision: true
  },
  [AIProvider.GLM]: {
    url: "https://open.bigmodel.cn/api/paas/v4/chat/completions",
    model: "glm-4",
    supportsVision: true
  }
};

// --- Analysis Functions ---

const analyzeWithGemini = async (
  taskType: IELTSTaskType,
  questionText: string,
  questionFile: Attachment | null,
  essayText: string,
  essayFile: Attachment | null,
  apiKey: string
): Promise<IELTSAnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey });
  const parts: any[] = [];
  
  parts.push({ text: buildSystemInstruction(taskType) });
  parts.push({ text: "--- QUESTION ---" });
  if (questionText) parts.push({ text: questionText });
  if (questionFile) parts.push({ inlineData: { mimeType: questionFile.mimeType, data: questionFile.data } });
  
  parts.push({ text: "--- ESSAY ---" });
  if (essayText) parts.push({ text: essayText });
  if (essayFile) parts.push({ inlineData: { mimeType: essayFile.mimeType, data: essayFile.data } });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: analysisSchema,
      temperature: 0.3,
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  return JSON.parse(text) as IELTSAnalysisResult;
};

const analyzeWithOpenAICompatible = async (
  provider: AIProvider,
  taskType: IELTSTaskType,
  questionText: string,
  questionFile: Attachment | null,
  essayText: string,
  essayFile: Attachment | null,
  apiKey: string
): Promise<IELTSAnalysisResult> => {
  const config = PROVIDERS[provider as Exclude<AIProvider, AIProvider.GEMINI>];
  if (!config) throw new Error(`Provider ${provider} not configured`);

  // Message Construction
  const content: any[] = [];
  
  content.push({ type: "text", text: "--- QUESTION ---" });
  if (questionText) content.push({ type: "text", text: questionText });
  
  if (questionFile && config.supportsVision) {
    content.push({ type: "image_url", image_url: { url: `data:${questionFile.mimeType};base64,${questionFile.data}` } });
  } else if (questionFile && !config.supportsVision) {
    content.push({ type: "text", text: "[Image uploaded but model does not support vision. Please refer to text prompt or ignore.]" });
  }

  content.push({ type: "text", text: "--- STUDENT ESSAY ---" });
  if (essayText) content.push({ type: "text", text: essayText });

  if (essayFile && config.supportsVision) {
    content.push({ type: "image_url", image_url: { url: `data:${essayFile.mimeType};base64,${essayFile.data}` } });
  } else if (essayFile && !config.supportsVision) {
    // Fallback warning for user? For now we just warn in prompt.
    throw new Error(`The selected model (${provider}) does not support image analysis. Please convert your essay to text.`);
  }

  // Payload
  const payload = {
    model: config.model,
    messages: [
      {
        role: "system",
        content: buildSystemInstruction(taskType) + "\n" + plainTextSchemaInstruction
      },
      {
        role: "user",
        content: content
      }
    ],
    temperature: 0.3,
    response_format: { type: "json_object" } // Try generic JSON mode
  };

  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`${provider} Error: ${response.status} - ${err}`);
  }

  const data = await response.json();
  const rawContent = data.choices?.[0]?.message?.content;

  if (!rawContent) throw new Error("No content received from API");

  try {
    // Clean Markdown code blocks if present
    const jsonString = rawContent.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonString) as IELTSAnalysisResult;
  } catch (e) {
    console.error("Failed to parse JSON from provider", rawContent);
    throw new Error("AI returned invalid JSON format.");
  }
};

// --- Main Export ---

export const analyzeEssay = async (
  provider: AIProvider,
  taskType: IELTSTaskType,
  questionText: string,
  questionFile: Attachment | null,
  essayText: string,
  essayFile: Attachment | null,
  apiKey: string
): Promise<IELTSAnalysisResult> => {
  if (!apiKey) throw new Error(`Missing API Key for ${provider}`);

  if (provider === AIProvider.GEMINI) {
    return analyzeWithGemini(taskType, questionText, questionFile, essayText, essayFile, apiKey);
  } else {
    return analyzeWithOpenAICompatible(provider, taskType, questionText, questionFile, essayText, essayFile, apiKey);
  }
};
