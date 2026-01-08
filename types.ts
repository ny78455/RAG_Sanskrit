export interface Story {
  id: string;
  title: string;
  contentSanskrit: string;
  contentEnglish: string; // Used for metadata/display, search runs on Sanskrit
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  isThinking?: boolean;
  contextUsed?: string[]; // Snippets of text used for the answer
}

export interface VectorChunk {
  text: string;
  vector: number[];
  sourceTitle: string;
}

export enum AppState {
  IDLE = 'IDLE',
  INGESTING = 'INGESTING',
  READY = 'READY',
  ERROR = 'ERROR'
}

export interface RAGResponse {
  sanskrit: string;
  english: string;
  context: string[];
}