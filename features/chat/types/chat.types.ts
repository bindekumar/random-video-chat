
export interface ReplyPayload {
  id: string;
  sender: string;
  message: string;
}

export interface ChatMessage {
  id: string;
  roomId?: string;
  sender: string;
  message: string;
  createdAt: number;
  replyTo?: ReplyPayload | null;
}

export interface SendMessagePayload extends ChatMessage {
  roomId: string;
}

export interface DeleteMessagePayload {
  roomId: string;
  messageId: string;
}

export interface MessageDeletedEvent {
  messageId: string;
}

export interface ChatRouteParams {
  roomId: string;
}

export interface MatchFoundData {
  roomId: string;
  partner?: {
    userId: string;
    username: string;
  };
}
