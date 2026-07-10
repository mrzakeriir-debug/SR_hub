export interface PicoCriteria {
  population: string;
  intervention: string;
  comparison: string;
  outcome: string;
}

export enum ScreeningStatus {
  PENDING = 'PENDING',
  INCLUDED = 'INCLUDED',
  EXCLUDED = 'EXCLUDED',
}

export enum ReviewStage {
  PROTOCOL = 'PROTOCOL',
  IMPORT = 'IMPORT',
  SCREENING = 'SCREENING',
  EXTRACTION = 'EXTRACTION',
  REPORTING = 'REPORTING',
}

export interface Paper {
  id: string;
  title: string;
  abstract: string;
  authors: string;
  journal: string;
  year: string;
  doi?: string;
  
  // Screening
  titleAbstractDecision: ScreeningStatus;
  titleAbstractReason?: string;
  fullTextDecision: ScreeningStatus;
  fullTextReason?: string;
  finalDecision: ScreeningStatus;
  exclusionReason?: string; // Standard reason, e.g., "Wrong population", "Wrong study design", "No comparison"
  
  // Extraction
  extractedData: Record<string, string>; // fieldName -> value
  extractionCompleted: boolean;
}

export interface ExtractionField {
  id: string;
  name: string;
  description: string;
  type: 'text' | 'number' | 'categorical';
  options?: string[]; // For categorical
}

export interface DatabaseSource {
  name: string;
  checked: boolean;
  searchResultCount: number;
}

export interface SystematicReviewProject {
  id: string;
  name: string;
  description: string;
  pico: PicoCriteria;
  databases: DatabaseSource[];
  searchQuery: string;
  papers: Paper[];
  searchResults?: Paper[];
  extractionFields: ExtractionField[];
  createdAt: string;
  updatedAt: string;
  reportSections: {
    title: string;
    introduction: string;
    methods: string;
    results: string;
    discussion: string;
  };
}

export interface ScreeningAIResponse {
  decision: 'INCLUDED' | 'EXCLUDED' | 'UNCERTAIN';
  reasoning: string;
  suggestedExclusionReason?: string;
}

export interface ExtractionAIResponse {
  extractedValues: Record<string, string>;
  confidenceLevels: Record<string, 'high' | 'medium' | 'low'>;
  excerpts: Record<string, string>;
}
