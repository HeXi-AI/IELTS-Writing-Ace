
export enum IELTSTaskType {
  TASK_1 = 'Task 1 (Academic)',
  TASK_2 = 'Task 2 (General/Academic)'
}

export interface CriterionScore {
  score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

export interface ErrorItem {
  originalText: string;
  correction: string;
  type: string;
  explanation: string;
}

export interface IELTSAnalysisResult {
  wordCount: number;
  transcribedEssay: string;
  overallBand: number;
  taskResponse: CriterionScore;
  coherenceCohesion: CriterionScore;
  lexicalResource: CriterionScore;
  grammaticalRange: CriterionScore;
  generalAdvice: string;
  improvedVersion: string;
  detailedErrors: ErrorItem[];
  topic?: string;
}

export interface Attachment {
  mimeType: string;
  data: string; // Base64 string without the prefix
  fileName: string;
}

export interface AnalysisState {
  isLoading: boolean;
  result: IELTSAnalysisResult | null;
  error: string | null;
}
