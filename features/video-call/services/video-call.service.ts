import { socket } from "@/lib/socket";
import { getCurrentUser } from "@/lib/auth";
import { SOCKET_EVENTS } from "@/servers/socket/events";

import {
  VIDEO_SOCKET_EVENTS,
  VIDEO_DEFAULTS,
} from "@/features/video-call/constants/video-call.constants";

import type {
  Gender,
  GenderPreference,
} from "@/features/matching/types/matching.types";

import type {
  VideoMessage,
  MatchFoundPayload,
  VideoOfferPayload,
  VideoAnswerPayload,
  IceCandidatePayload,
  VideoCallEndedPayload,
  SendVideoMessagePayload,
  DeleteVideoMessagePayload,
} from "@/features/video-call/types/video-call.types";

export function connectVideoSocket(): void {
  if (!socket.connected) {
    socket.connect();
  }
}

export function joinVideoRoom(roomId: string): void {
  if (!roomId) return;

  socket.emit(SOCKET_EVENTS.JOIN_ROOM, roomId);
}

export function leaveVideoRoom(roomId: string): void {
  if (!roomId) return;

  socket.emit(SOCKET_EVENTS.LEAVE_ROOM, roomId);
}

/**
 * Notify the other participant before leaving a video room.
 */
export function endVideoCall(roomId: string): void {
  if (!roomId || !socket.connected) return;

  socket.emit(VIDEO_SOCKET_EVENTS.CALL_ENDED, {
    roomId,
  });
}

export function sendVideoOffer(
  payload: VideoOfferPayload
): void {
  socket.emit(VIDEO_SOCKET_EVENTS.OFFER, payload);
}

export function sendVideoAnswer(
  payload: VideoAnswerPayload
): void {
  socket.emit(VIDEO_SOCKET_EVENTS.ANSWER, payload);
}

export function sendIceCandidate(
  payload: IceCandidatePayload
): void {
  socket.emit(VIDEO_SOCKET_EVENTS.ICE_CANDIDATE, payload);
}

export function sendVideoChatMessage(
  message: SendVideoMessagePayload
): void {
  socket.emit(SOCKET_EVENTS.SEND_MESSAGE, message);
}

export function deleteVideoChatMessage(
  payload: DeleteVideoMessagePayload
): void {
  socket.emit(SOCKET_EVENTS.DELETE_MESSAGE, payload);
}

/**
 * Start searching for the next video stranger.
 * Preserve the user's gender and selected partner preference.
 */
export function startNextVideoStranger(roomId: string): void {
  const currentUser = getCurrentUser();

  const savedGender =
    typeof window !== "undefined"
      ? sessionStorage.getItem("vchatz_own_gender")
      : null;

  const savedPreference =
    typeof window !== "undefined"
      ? sessionStorage.getItem(
          "vchatz_partner_gender_preference"
        )
      : null;

  const gender: Gender =
    savedGender === "female" || savedGender === "male"
      ? savedGender
      : "male";

  const partnerGenderPreference: GenderPreference =
    savedPreference === "female" ||
    savedPreference === "male" ||
    savedPreference === "any"
      ? savedPreference
      : "any";

  // Notify the old partner before leaving the room.
  endVideoCall(roomId);
  leaveVideoRoom(roomId);

  socket.emit(SOCKET_EVENTS.START_CHAT, {
    token: currentUser.token,
    userId: currentUser.userId ?? undefined,
    username: currentUser.username || "Guest",
    type: VIDEO_DEFAULTS.CHAT_TYPE,
    gender,
    partnerGenderPreference,
    isGuest: currentUser.isGuest,
  });
}

export function subscribeVideoEvents(handlers: {
  onConnect: () => void;
  onMessage: (message: VideoMessage) => void;
  onMatchFound: (data: MatchFoundPayload) => void;
  onVideoOffer: (data: VideoOfferPayload) => void;
  onVideoAnswer: (data: VideoAnswerPayload) => void;
  onIceCandidate: (data: IceCandidatePayload) => void;
  onCallEnded: (data: VideoCallEndedPayload) => void;
  onMessageDeleted: (messageId: string) => void;
}): () => void {
  const handleConnect = () => handlers.onConnect();

  const handleMessage = (message: VideoMessage) => {
    handlers.onMessage(message);
  };

  const handleMatchFound = (data: MatchFoundPayload) => {
    handlers.onMatchFound(data);
  };

  const handleVideoOffer = (data: VideoOfferPayload) => {
    handlers.onVideoOffer(data);
  };

  const handleVideoAnswer = (data: VideoAnswerPayload) => {
    handlers.onVideoAnswer(data);
  };

  const handleIceCandidate = (data: IceCandidatePayload) => {
    handlers.onIceCandidate(data);
  };

  const handleCallEnded = (data: VideoCallEndedPayload) => {
    handlers.onCallEnded(data);
  };

  const handleMessageDeleted = (data: {
    messageId: string;
  }) => {
    handlers.onMessageDeleted(data.messageId);
  };

  socket.on("connect", handleConnect);
  socket.on("message", handleMessage);
  socket.on(SOCKET_EVENTS.MATCH_FOUND, handleMatchFound);
  socket.on(VIDEO_SOCKET_EVENTS.OFFER, handleVideoOffer);
  socket.on(VIDEO_SOCKET_EVENTS.ANSWER, handleVideoAnswer);
  socket.on(
    VIDEO_SOCKET_EVENTS.ICE_CANDIDATE,
    handleIceCandidate
  );
  socket.on(
    VIDEO_SOCKET_EVENTS.CALL_ENDED,
    handleCallEnded
  );
  socket.on(
    SOCKET_EVENTS.MESSAGE_DELETED,
    handleMessageDeleted
  );

  return () => {
    socket.off("connect", handleConnect);
    socket.off("message", handleMessage);
    socket.off(SOCKET_EVENTS.MATCH_FOUND, handleMatchFound);
    socket.off(VIDEO_SOCKET_EVENTS.OFFER, handleVideoOffer);
    socket.off(VIDEO_SOCKET_EVENTS.ANSWER, handleVideoAnswer);
    socket.off(
      VIDEO_SOCKET_EVENTS.ICE_CANDIDATE,
      handleIceCandidate
    );
    socket.off(
      VIDEO_SOCKET_EVENTS.CALL_ENDED,
      handleCallEnded
    );
    socket.off(
      SOCKET_EVENTS.MESSAGE_DELETED,
      handleMessageDeleted
    );
  };
}

export function getVideoSocketId(): string {
  return socket.id || "Self";
}

export function isVideoSocketConnected(): boolean {
  return socket.connected;
}