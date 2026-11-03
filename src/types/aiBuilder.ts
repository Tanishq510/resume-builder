export interface AiBuilderExperienceResult {
  id: string;
  bullets: string[];
}

export interface ResumeDraftResult {
  summary: string;
  experience: AiBuilderExperienceResult[];
  notes: string[];
}

export interface JobTailorResult extends ResumeDraftResult {
  matchScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  skillsSuggestions: string[];
}

export type EnhanceResult = ResumeDraftResult;

export interface RoastResult {
  headline: string;
  roastLines: string[];
  savagery: number;
  silverLining: string;
}
