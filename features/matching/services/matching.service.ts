
import { socket } from "@/lib/socket";
import { SOCKET_EVENTS } from "@/servers/socket/events";
import { getCurrentUser } from "@/lib/auth";

import type {
  ChatMode,
  Gender,
  GenderPreference,
  MatchFoundData,
} from "@/features/matching/types/matching.types";

export function connectMatchingSocket(): void {
  if (!socket.connected) {
    socket.connect();
  }
}

export function startMatching(
  username: string,
  gender: Gender,
  mode: ChatMode,
  partnerGenderPreference: GenderPreference = "any"
): void {
  connectMatchingSocket();

  const currentUser = getCurrentUser();
  const guestName = username.trim() || "Guest";

  // Preserve selections for Next Stranger.
  if (typeof window !== "undefined") {
    sessionStorage.setItem("vchatz_own_gender", gender);

    sessionStorage.setItem(
      "vchatz_partner_gender_preference",
      partnerGenderPreference
    );
  }

  socket.emit(SOCKET_EVENTS.START_CHAT, {
    token: currentUser?.token,
    userId: currentUser?.userId,
    username: currentUser?.isGuest
      ? guestName
      : currentUser?.username,
    gender,
    type: mode,
    partnerGenderPreference,
    isGuest: currentUser?.isGuest ?? true,
  });
}

export function cancelMatching(): void {
  socket.emit(SOCKET_EVENTS.LEAVE_QUEUE);
}

export function subscribeMatchingEvents(handlers: {
  onConnect: () => void;
  onWaiting: () => void;
  onMatchFound: (data: MatchFoundData) => void;
}): () => void {
  const handleConnect = () => handlers.onConnect();
  const handleWaiting = () => handlers.onWaiting();

  const handleMatchFound = (data: MatchFoundData) => {
    handlers.onMatchFound(data);
  };

  socket.on("connect", handleConnect);
  socket.on(SOCKET_EVENTS.WAITING, handleWaiting);
  socket.on(SOCKET_EVENTS.MATCH_FOUND, handleMatchFound);

  return () => {
    socket.off("connect", handleConnect);
    socket.off(SOCKET_EVENTS.WAITING, handleWaiting);
    socket.off(SOCKET_EVENTS.MATCH_FOUND, handleMatchFound);
  };
}
