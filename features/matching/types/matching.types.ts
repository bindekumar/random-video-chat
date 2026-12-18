export type ChatMode = "text" | "video";

export type Gender = "male" | "female";

export interface MatchingInput {
  username: string;
  gender: Gender;
  mode: ChatMode;
  agreedToTerms: boolean;
}

export interface MatchFoundData {
  roomId: string;
  initiator: boolean;
  partner?: {
    userId: string;
    username: string;
  };
}