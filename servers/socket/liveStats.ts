export type ParticipantStatus = "idle" | "queue" | "active";

export interface LiveCallStats {
  activeMembers: number; // Users currently matched / in active call
  inQueue: number;       // Users currently waiting in queue
  totalMembers: number;  // Total connected sockets right now
  updatedAt: string;
}

const participantStates = new Map<string, ParticipantStatus>();
const activePartnerMap = new Map<string, string>(); // socketId -> partnerSocketId

export function markConnected(socketId: string): void {
  if (!participantStates.has(socketId)) {
    participantStates.set(socketId, "idle");
  }
}

export function markQueued(socketId: string): void {
  releasePartner(socketId, "idle");
  participantStates.set(socketId, "queue");
}

export function markPairActive(socketA: string, socketB: string): void {
  // Agar pehle se kisi aur partner ke saath attached tha toh release karein
  releasePartner(socketA, "idle");
  releasePartner(socketB, "idle");

  activePartnerMap.set(socketA, socketB);
  activePartnerMap.set(socketB, socketA);

  participantStates.set(socketA, "active");
  participantStates.set(socketB, "active");
}

export function markIdle(socketId: string): void {
  releasePartner(socketId, "idle");
  if (participantStates.has(socketId)) {
    participantStates.set(socketId, "idle");
  }
}

export function releasePartner(
  socketId: string,
  partnerNextStatus: ParticipantStatus = "idle"
): void {
  const partnerId = activePartnerMap.get(socketId);
  if (!partnerId) return;

  activePartnerMap.delete(socketId);
  activePartnerMap.delete(partnerId);

  if (participantStates.has(partnerId)) {
    participantStates.set(partnerId, partnerNextStatus);
  }
}

export function markDisconnected(socketId: string): void {
  releasePartner(socketId, "idle");
  participantStates.delete(socketId);
}

export function getLiveStats(queueCountFromStore?: number): LiveCallStats {
  let activeMembers = 0;
  let queuedFromMap = 0;

  for (const status of participantStates.values()) {
    if (status === "active") {
      activeMembers += 1;
    } else if (status === "queue") {
      queuedFromMap += 1;
    }
  }

  const inQueue =
    typeof queueCountFromStore === "number" ? queueCountFromStore : queuedFromMap;

  return {
    activeMembers,
    inQueue,
    totalMembers: participantStates.size,
    updatedAt: new Date().toISOString(),
  };
}