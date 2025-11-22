export interface ResumeData {
  skills: string[];
  experience: string[];
  education: string[];
  summary: string;
}

export interface MatchAnalysis {
  matchScore: number;
  strengths: string[];
  gaps: string[];
  insights: string[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
}

