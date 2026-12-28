export type ChatMode = "text" | "video";

export type Gender = "male" | "female";

export type GenderPreference = "male" | "female" | "any";

export interface MatchingInput {
  username: string;
  gender: Gender;
  mode: ChatMode;
  agreedToTerms: boolean;
  partnerGenderPreference?: GenderPreference;
}

export interface MatchFoundData {
  roomId: string;
  initiator: boolean;
  partner?: {
    userId: string;
    username: string;
  };
}
