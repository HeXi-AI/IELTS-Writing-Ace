
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { IELTSAnalysisResult, IELTSTaskType, Attachment } from "../types";

// Schema definition for the structured output
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    wordCount: { type: Type.NUMBER, description: "The accurate word count of the student's essay." },
    transcribedEssay: { type: Type.STRING, description: "The exact transcription of the student's essay. If the input was text, return it as is. If image, transcribe accurately." },
    topic: { type: Type.STRING, description: "The exact topic or question prompt that this essay is addressing. If the user provided a question, use that. If not, infer it." },
    overallBand: { type: Type.NUMBER, description: "The overall IELTS band score (0-9), increments of 0.5" },
    taskResponse: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER, description: "Score for Task Response/Achievement (0-9)" },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of specific strengths." },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of specific weaknesses/errors." },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actionable suggestions for improvement." }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    coherenceCohesion: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER, description: "Score for Coherence and Cohesion (0-9)" },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    lexicalResource: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER, description: "Score for Lexical Resource (0-9)" },
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["score", "strengths", "weaknesses", "suggestions"]
    },
    grammaticalRange: {
      type: Type.OBJECT,
      properties: {
        score: { type: Type.NUMBER, description: "Score for Grammatical Range and Accuracy (0-9)" },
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
          originalText: { type: Type.STRING, description: "The specific segment of text containing the error." },
          correction: { type: Type.STRING, description: "The corrected version." },
          type: { type: Type.STRING, description: "Type of error (e.g., Grammar, Vocabulary, Spelling, Punctuation)." },
          explanation: { type: Type.STRING, description: "Brief explanation of the error." }
        }
      },
      description: "A comprehensive list of ALL grammatical, lexical, and spelling errors found in the essay."
    },
    generalAdvice: { type: Type.STRING, description: "Overall summary and actionable advice for improvement" },
    improvedVersion: { type: Type.STRING, description: "A complete Band 8.0 model essay written from scratch in response to the provided question/topic. Do not simply edit the user's text; provide a fresh, exemplary answer." }
  },
  required: ["wordCount", "transcribedEssay", "topic", "overallBand", "taskResponse", "coherenceCohesion", "lexicalResource", "grammaticalRange", "detailedErrors", "generalAdvice", "improvedVersion"]
};

export const analyzeEssay = async (
  taskType: IELTSTaskType,
  questionText: string,
  questionFile: Attachment | null,
  essayText: string,
  essayFile: Attachment | null,
  userApiKey: string
): Promise<IELTSAnalysisResult> => {
  try {
    if (!userApiKey) {
      throw new Error("API Key is missing. Please add your API Key in Settings.");
    }

    const ai = new GoogleGenAI({ apiKey: userApiKey });
    const modelId = "gemini-2.5-flash";
    
    // Construct the prompt parts
    const parts: any[] = [];

    // Add System Instruction context within the user prompt for clarity
    const instruction = `
      Act as a strict, certified IELTS examiner. 
      Task Type: ${taskType}
      
      INSTRUCTIONS:
      1. Transcribe the essay accurately if it is an image/PDF. Return this as 'transcribedEssay'. If provided as text, return the text.
      2. Count the words strictly.
         - CRITICAL: If word count is under 150 (for Task 1) or under 250 (for Task 2), you MUST penalize the Task Response score according to official guidelines.
      3. Evaluate strictly based on the official public IELTS writing band descriptors.
      4. DETAILED ERROR CHECK:
         - Identify EVERY single error (Grammar, Vocabulary, Spelling, Punctuation).
         - List them in the 'detailedErrors' array.
         - Provide the Original text, Correction, Type, and Explanation for each.
      5. For each of the 4 criteria (TR, CC, LR, GRA), provide:
         - A Band Score (0-9).
         - Specific Strengths.
         - Specific Weaknesses.
         - Suggestions.
      6. GENERATE MODEL ANSWER (IMPORTANT):
         - Write a completely new, Band 8.0 Model Answer for the provided Question/Topic.
         - Identify the 'topic' clearly in the output.
         - If the user uploaded a Question Image or Text, answer that specific prompt.
         - If NO Question was provided, INFER the exact topic from the student's essay and write a Model Answer for that inferred topic.
         - The Model Answer must be a full essay, distinct from the student's original.
         - The goal is an "Ideal Band 8.0" answer: it should be well-structured, coherent, and error-free, but natural and attainable for a learner (not overly archaic or academic beyond reason).
         - Return this in the 'improvedVersion' field.
      
      Output STRICT JSON matching the schema.
    `;
    
    parts.push({ text: instruction });

    // 1. Handle Question
    parts.push({ text: "--- START OF QUESTION ---" });
    if (questionText) {
      parts.push({ text: `Question Text: "${questionText}"` });
    }
    if (questionFile) {
      parts.push({
        inlineData: {
          mimeType: questionFile.mimeType,
          data: questionFile.data
        }
      });
    }
    parts.push({ text: "--- END OF QUESTION ---" });

    // 2. Handle Essay
    parts.push({ text: "--- START OF STUDENT ESSAY ---" });
    if (essayText) {
      parts.push({ text: `Essay Text: "${essayText}"` });
    }
    if (essayFile) {
      parts.push({
        inlineData: {
          mimeType: essayFile.mimeType,
          data: essayFile.data
        }
      });
    }
    parts.push({ text: "--- END OF STUDENT ESSAY ---" });

    const response = await ai.models.generateContent({
      model: modelId,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.3, 
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response received from AI");

    return JSON.parse(jsonText) as IELTSAnalysisResult;

  } catch (error) {
    console.error("Error analyzing essay:", error);
    throw error;
  }
};
