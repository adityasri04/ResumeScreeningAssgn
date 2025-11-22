export interface ResumeData {
  text: string;
  skills: string[];
  experience: string[];
  education: string[];
  summary: string;
}

export interface JobDescription {
  text: string;
  requirements: string[];
  preferredSkills: string[];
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
  timestamp: Date;
}

export interface DocumentChunk {
  id: string;
  text: string;
  metadata: {
    type: 'resume' | 'job_description';
    section: string;
    documentId: string;
  };
}

