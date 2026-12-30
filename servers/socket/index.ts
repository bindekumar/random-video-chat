
import { Server, Socket } from "socket.io";

import { SOCKET_EVENTS } from "./events";
import { verifySocketToken } from "../utils/verifySocketToken";

import {
  addUser,
  removeUser,
  getOnlineUsers,
} from "./users";

import {
  addToQueue,
  getWaitingUser,
  removeFromQueue,
  getQueueCount,
  type ChatMode,
  type GenderPreference,
  type WaitingUser,
} from "./queue";

import UserSubscription from "../../features/admin/models/UserSubscription.model";
import "../../features/admin/models/SubscriptionPlan.model";

import {
  markConnected,
  markQueued,
  markPairActive,
  markIdle,
  markDisconnected,
  getLiveStats,
} from "./liveStats";

interface StartChatData {
  token?: string;
  userId?: string;
  username: string;
  gender: string;
  isGuest?: boolean;
  type?: ChatMode;
  partnerGenderPreference?: GenderPreference | "all";
}

interface ChatMessageData {
  id: string;
  roomId: string;
  sender: string;
  message: string;
  createdAt: number;
  replyTo?: {
    id: string;
    sender: string;
    message: string;
  } | null;
}

interface DeleteMessageData {
  roomId: string;
  messageId: string;
}

export default function initializeSocket(io: Server) {
  io.on(SOCKET_EVENTS.CONNECTION, (socket: Socket) => {
    console.log(`Connected: ${socket.id}`);

    markConnected(socket.id);

    /*
     * USER ONLINE
     */
    socket.on(
      SOCKET_EVENTS.USER_ONLINE,
      (user: {
        userId: string;
        username: string;
      }) => {
        if (!user?.userId || !user?.username) return;

        addUser({
          userId: user.userId,
          username: user.username,
          socketId: socket.id,
        });

        console.log(`${user.username} is online`);
        console.log(`Online Users: ${getOnlineUsers().length}`);

        io.emit(
          SOCKET_EVENTS.ONLINE_USERS,
          getOnlineUsers()
        );
      }
    );

    /*
     * START RANDOM CHAT
     */
    socket.on(
      SOCKET_EVENTS.START_CHAT,
      async (data: StartChatData) => {
        if (!data) return;

        const authUser = verifySocketToken(data.token);

        const chatType: ChatMode =
          data.type === "text" ? "text" : "video";

        /*
         * VERIFY ACTIVE SUBSCRIPTION
         *
         * Guest / Free = no gender filtering.
         * Premium = active subscription + active plan.
         */
        let hasActiveSubscription = false;

        if (authUser?.id) {
          try {
            const now = new Date();

            const activeSubscription =
              await UserSubscription.findOne({
                userId: authUser.id,
                status: "active",
                startsAt: { $lte: now },
                $or: [
                  { expiresAt: null },
                  { expiresAt: { $gt: now } },
                ],
              }).populate({
                path: "planId",
                select: "isActive",
              });

            const subscriptionPlan =
              activeSubscription?.planId as
                | { isActive?: boolean }
                | null
                | undefined;

            hasActiveSubscription = Boolean(
              activeSubscription &&
              subscriptionPlan?.isActive === true
            );
          } catch (error) {
            console.error(
              "Subscription verification failed:",
              error
            );

            // Fail closed.
            hasActiveSubscription = false;
          }
        }

        /*
         * RESOLVE GENDER PREFERENCE
         */
        let partnerGenderPreference: GenderPreference = "any";

        if (hasActiveSubscription) {
          const requestedPreference =
            data.partnerGenderPreference?.toLowerCase();

          if (
            requestedPreference === "female" ||
            requestedPreference === "male"
          ) {
            partnerGenderPreference = requestedPreference;
          }
        }

        /*
         * BUILD CURRENT USER
         */
        const requestedGender =
          data.gender?.toLowerCase();

        const gender =
          requestedGender === "female" ||
          requestedGender === "male"
            ? requestedGender
            : "any";

        const currentUser: WaitingUser = {
          userId: authUser?.id ?? socket.id,

          username:
            authUser?.username ?? data.username ?? "Guest",

          socketId: socket.id,

          isGuest: !authUser,

          gender,

          type: chatType,

          partnerGenderPreference,
        };

        // Prevent duplicate queue entries.
        removeFromQueue(socket.id);

        console.log(
          `Searching: ${currentUser.username} (${chatType})`
        );

        console.log(
          `Premium access: ${hasActiveSubscription}`
        );

        console.log(
          `Partner preference: ${partnerGenderPreference}`
        );

        /*
         * FIND MUTUALLY COMPATIBLE PARTNER
         */
        const waitingUser = getWaitingUser(
          chatType,
          currentUser
        );

        /*
         * NO PARTNER FOUND
         */
        if (!waitingUser) {
          addToQueue(currentUser);

          markQueued(socket.id);

          socket.emit(SOCKET_EVENTS.WAITING);

          console.log(
            `User added to ${chatType} queue. Queue: ${getQueueCount()}`
          );

          console.log(
            "Live Stats:",
            getLiveStats(getQueueCount())
          );

          return;
        }

        /*
         * CHECK PARTNER SOCKET
         */
        const partnerSocket = io.sockets.sockets.get(
          waitingUser.socketId
        );

        if (!partnerSocket) {
          markDisconnected(waitingUser.socketId);

          addToQueue(currentUser);

          markQueued(socket.id);

          socket.emit(SOCKET_EVENTS.WAITING);

          console.log(
            "Partner unavailable. User added to queue."
          );

          return;
        }

        /*
         * CREATE MATCH
         */
        const roomId =
          `room_${waitingUser.socketId}_${socket.id}`;

        socket.join(roomId);

        partnerSocket.join(roomId);

        markPairActive(
          partnerSocket.id,
          socket.id
        );

        console.log("=================================");
        console.log("Match Found");
        console.log("Room:", roomId);
        console.log("User 1:", waitingUser.username);
        console.log("User 2:", currentUser.username);
        console.log("Mode:", chatType);

        console.log(
          "Live Stats:",
          getLiveStats(getQueueCount())
        );

        console.log("=================================");

        /*
         * MATCH FOUND
         *
         * New user: initiator = true
         * Waiting user: initiator = false
         */
        socket.emit(SOCKET_EVENTS.MATCH_FOUND, {
          roomId,
          initiator: true,
          partner: {
            userId: waitingUser.userId,
            username: waitingUser.username,
          },
        });

        partnerSocket.emit(SOCKET_EVENTS.MATCH_FOUND, {
          roomId,
          initiator: false,
          partner: {
            userId: currentUser.userId,
            username: currentUser.username,
          },
        });
      }
    );

    /*
     * CANCEL SEARCH / LEAVE QUEUE
     */
    socket.on(SOCKET_EVENTS.LEAVE_QUEUE, () => {
      const removedUser = removeFromQueue(socket.id);

      markIdle(socket.id);

      console.log(
        `Search cancelled: ${socket.id}`,
        removedUser
          ? "User removed from queue"
          : "User was not queued"
      );

      console.log(
        "Live Stats:",
        getLiveStats(getQueueCount())
      );
    });

    /*
     * JOIN ROOM
     */
    socket.on(
      SOCKET_EVENTS.JOIN_ROOM,
      (roomId: string) => {
        if (
          typeof roomId !== "string" ||
          !roomId.trim()
        ) {
          return;
        }

        socket.join(roomId);

        console.log(`${socket.id} joined room ${roomId}`);
      }
    );

    /*
     * LEAVE ROOM
     */
    socket.on(
      SOCKET_EVENTS.LEAVE_ROOM,
      (roomId?: string) => {
        if (roomId) {
          socket.leave(roomId);
        }

        removeFromQueue(socket.id);

        markIdle(socket.id);

        console.log(
          `${socket.id} left room ${roomId ?? ""}`
        );
      }
    );

    /*
     * VIDEO CALL ENDED
     *
     * Notify the other participant before leaving.
     */
    socket.on(
      "video-call-ended",
      (data: { roomId: string }) => {
        if (
          !data?.roomId ||
          typeof data.roomId !== "string" ||
          !socket.rooms.has(data.roomId)
        ) {
          return;
        }

        console.log(
          `Video call ended by: ${socket.id}`,
          `Room: ${data.roomId}`
        );

        removeFromQueue(socket.id);

        markIdle(socket.id);

        socket.to(data.roomId).emit("video-call-ended", {
          roomId: data.roomId,
          from: socket.id,
        });
      }
    );

    /*
     * SEND MESSAGE
     */
    socket.on(
      SOCKET_EVENTS.SEND_MESSAGE,
      (data: ChatMessageData) => {
        if (
          !data ||
          typeof data.roomId !== "string" ||
          !data.roomId.trim() ||
          typeof data.message !== "string" ||
          !socket.rooms.has(data.roomId)
        ) {
          return;
        }

        console.log(`${socket.id}: ${data.message}`);

        io.to(data.roomId).emit("message", {
          ...data,
          sender: socket.id,
        });
      }
    );

    /*
     * DELETE MESSAGE
     */
    socket.on(
      SOCKET_EVENTS.DELETE_MESSAGE,
      (data: DeleteMessageData) => {
        if (
          !data ||
          typeof data.roomId !== "string" ||
          !data.roomId.trim() ||
          typeof data.messageId !== "string" ||
          !data.messageId.trim() ||
          !socket.rooms.has(data.roomId)
        ) {
          return;
        }

        socket.to(data.roomId).emit(
          SOCKET_EVENTS.MESSAGE_DELETED,
          {
            messageId: data.messageId,
          }
        );

        console.log(
          `Message deleted in room ${data.roomId}: ${data.messageId}`
        );
      }
    );

    /*
     * WEBRTC VIDEO OFFER
     */
    socket.on(
      "video-offer",
      (data: {
        roomId: string;
        offer: RTCSessionDescriptionInit;
      }) => {
        if (
          !data?.roomId ||
          !socket.rooms.has(data.roomId)
        ) {
          return;
        }

        socket.to(data.roomId).emit("video-offer", {
          roomId: data.roomId,
          offer: data.offer,
          from: socket.id,
        });
      }
    );

    /*
     * WEBRTC VIDEO ANSWER
     */
    socket.on(
      "video-answer",
      (data: {
        roomId: string;
        answer: RTCSessionDescriptionInit;
      }) => {
        if (
          !data?.roomId ||
          !socket.rooms.has(data.roomId)
        ) {
          return;
        }

        socket.to(data.roomId).emit("video-answer", {
          roomId: data.roomId,
          answer: data.answer,
          from: socket.id,
        });
      }
    );

    /*
     * WEBRTC ICE CANDIDATE
     */
    socket.on(
      "ice-candidate",
      (data: {
        roomId: string;
        candidate: RTCIceCandidateInit;
      }) => {
        if (
          !data?.roomId ||
          !socket.rooms.has(data.roomId)
        ) {
          return;
        }

        socket.to(data.roomId).emit("ice-candidate", {
          roomId: data.roomId,
          candidate: data.candidate,
          from: socket.id,
        });
      }
    );

    /*
     * DISCONNECT
     */
    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      const removedUser = removeUser(socket.id);

      removeFromQueue(socket.id);

      markDisconnected(socket.id);

      if (removedUser) {
        console.log(`${removedUser.username} disconnected`);

        console.log(
          `Online Users: ${getOnlineUsers().length}`
        );

        io.emit(
          SOCKET_EVENTS.ONLINE_USERS,
          getOnlineUsers()
        );
      }

      console.log(`Socket Disconnected: ${socket.id}`);

      console.log(
        "Live Stats:",
        getLiveStats(getQueueCount())
      );
    });
  });
}
