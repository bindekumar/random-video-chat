export interface VideoReplyPayload {
  id: string;
  sender: string;
  message: string;
}

export interface VideoMessage {
  id: string;
  roomId?: string;
  sender: string;
  message: string;
  createdAt: number;
  replyTo?: VideoReplyPayload | null;
}

export interface MatchFoundPayload {
  roomId: string;
  initiator?: boolean;
  isInitiator?: boolean;
  partnerId?: string;
  partner?: {
    userId: string;
    username: string;
  };
}

export interface VideoOfferPayload {
  roomId?: string;
  offer: RTCSessionDescriptionInit;
  from?: string;
}

export interface VideoAnswerPayload {
  roomId?: string;
  answer: RTCSessionDescriptionInit;
  from?: string;
}

export interface IceCandidatePayload {
  roomId?: string;
  candidate: RTCIceCandidateInit;
}

export interface VideoCallEndedPayload {
  roomId: string;
  from?: string;
}

export interface SendVideoMessagePayload extends VideoMessage {
  roomId: string;
}

export interface DeleteVideoMessagePayload {
  roomId: string;
  messageId: string;
}

export interface VideoCallRouteParams {
  roomId: string;
}