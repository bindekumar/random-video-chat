export interface CallStats {
  activeMembers: number; // Currently in active video call/room
  inQueue: number;       // Waiting in queue for a match
  totalMembers: number;  // Total currently connected/online on random chat
  updatedAt: string;
}

type ParticipantState = "idle" | "queue" | "active";

const globalForStats = globalThis as unknown as {
  __randomChatParticipants?: Map<string, ParticipantState>;
};

const participants =
  globalForStats.__randomChatParticipants ?? new Map<string, ParticipantState>();

if (!globalForStats.__randomChatParticipants) {
  globalForStats.__randomChatParticipants = participants;
}

export function setParticipantState(socketId: string, state: ParticipantState) {
  participants.set(socketId, state);
}

export function removeParticipant(socketId: string) {
  participants.delete(socketId);
}

export function getLiveCallStats(): CallStats {
  let activeMembers = 0;
  let inQueue = 0;

  for (const state of participants.values()) {
    if (state === "active") activeMembers += 1;
    else if (state === "queue") inQueue += 1;
  }

  return {
    activeMembers,
    inQueue,
    totalMembers: participants.size,
    updatedAt: new Date().toISOString(),
  };
}