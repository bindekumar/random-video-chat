
import { socket } from "@/lib/socket";
import { getCurrentUser } from "@/lib/auth";
import { SOCKET_EVENTS } from "@/servers/socket/events";

import type {
  ChatMessage,
  DeleteMessagePayload,
  MatchFoundData,
  SendMessagePayload,
} from "@/features/chat/types/chat.types";

export function connectChatSocket(): void {
  if (!socket.connected) {
    socket.connect();
  }
}

export function joinChatRoom(roomId: string): void {
  if (!roomId) return;
  socket.emit(SOCKET_EVENTS.JOIN_ROOM, roomId);
}

export function leaveChatRoom(roomId: string): void {
  if (!roomId) return;
  socket.emit(SOCKET_EVENTS.LEAVE_ROOM, roomId);
}

export function sendChatMessage(
  message: SendMessagePayload
): void {
  socket.emit(SOCKET_EVENTS.SEND_MESSAGE, message);
}

export function deleteChatMessage(
  payload: DeleteMessagePayload
): void {
  socket.emit(SOCKET_EVENTS.DELETE_MESSAGE, payload);
}

export function startNextStranger(roomId: string): void {
  const currentUser = getCurrentUser();

  leaveChatRoom(roomId);

  socket.emit(SOCKET_EVENTS.START_CHAT, {
    token: currentUser.token,
    userId: currentUser.userId ?? undefined,
    username: currentUser.username || "Guest",
    type: "text",
    gender: "any",
    isGuest: currentUser.isGuest,
  });
}

export function subscribeChatEvents(handlers: {
  onConnect: () => void;
  onMessage: (message: ChatMessage) => void;
  onMatchFound: (data: MatchFoundData) => void;
  onMessageDeleted: (messageId: string) => void;
}): () => void {
  const handleConnect = () => handlers.onConnect();

  const handleMessage = (message: ChatMessage) => {
    handlers.onMessage(message);
  };

  const handleMatchFound = (data: MatchFoundData) => {
    handlers.onMatchFound(data);
  };

  const handleMessageDeleted = (data: {
    messageId: string;
  }) => {
    handlers.onMessageDeleted(data.messageId);
  };

  socket.on("connect", handleConnect);
  socket.on("message", handleMessage);
  socket.on(
    SOCKET_EVENTS.MATCH_FOUND,
    handleMatchFound
  );
  socket.on(
    SOCKET_EVENTS.MESSAGE_DELETED,
    handleMessageDeleted
  );

  return () => {
    socket.off("connect", handleConnect);
    socket.off("message", handleMessage);
    socket.off(
      SOCKET_EVENTS.MATCH_FOUND,
      handleMatchFound
    );
    socket.off(
      SOCKET_EVENTS.MESSAGE_DELETED,
      handleMessageDeleted
    );
  };
}

export function getSocketId(): string {
  return socket.id || "Self";
}

export function isChatSocketConnected(): boolean {
  return socket.connected;
}
