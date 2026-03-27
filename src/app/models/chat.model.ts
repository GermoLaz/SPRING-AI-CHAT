export type MessageRole = 'user' | 'assistant' | 'error';

export interface ChatMessage {
  id: number;
  role: MessageRole;
  content: string;
  timestamp: Date;
}
