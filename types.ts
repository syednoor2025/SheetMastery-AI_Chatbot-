
export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export interface SpreadsheetTopic {
  title: string;
  prompt: string;
  icon: string;
}
