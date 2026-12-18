
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  connectChatSocket,
  deleteChatMessage,
  getSocketId,
  isChatSocketConnected,
  joinChatRoom,
  leaveChatRoom,
  sendChatMessage,
  startNextStranger,
  subscribeChatEvents,
} from "@/features/chat/services/chat.service";

import { EMOJI_CATEGORIES } from "@/features/chat/constants/emoji.constants";

import type {
  ChatMessage,
  ReplyPayload,
  MatchFoundData,
} from "@/features/chat/types/chat.types";

export function useChatViewModel(roomId: string) {
  const router = useRouter();

  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copiedRoomId, setCopiedRoomId] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiCategoryIndex, setEmojiCategoryIndex] = useState(0);
  const [emojiSearch, setEmojiSearch] = useState("");
  const [isSearchingNext, setIsSearchingNext] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ReplyPayload | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  /*
   * SOCKET LIFECYCLE
   */
  useEffect(() => {
    if (!roomId) return;

    const handleConnect = () => {
      console.log("Connected to socket, joining room:", roomId);
      joinChatRoom(roomId);
    };

    const unsubscribe = subscribeChatEvents({
      onConnect: handleConnect,

      onMessage: (data: ChatMessage) => {
        setMessages((previous) => {
          const isDuplicate = previous.some(
            (message) => message.id === data.id
          );

          if (isDuplicate) return previous;

          return [...previous, data];
        });
      },

      onMatchFound: (data: MatchFoundData) => {
        setIsSearchingNext(false);
        router.push(`/chat/${data.roomId}`);
      },

      onMessageDeleted: (messageId: string) => {
        setMessages((previous) =>
          previous.filter((message) => message.id !== messageId)
        );
      },
    });

    connectChatSocket();

    if (isChatSocketConnected()) {
      handleConnect();
    }

    return () => {
      unsubscribe();
      leaveChatRoom(roomId);
    };
  }, [roomId, router]);

  /*
   * SEND MESSAGE
   */
  const handleSendMessage = useCallback(
    (event?: FormEvent) => {
      if (event) event.preventDefault();

      const trimmedMessage = inputMessage.trim();

      if (!trimmedMessage || !roomId) return;

      const newMessage: ChatMessage & { roomId: string } = {
        id: crypto.randomUUID(),
        roomId,
        sender: getSocketId(),
        message: trimmedMessage,
        createdAt: Date.now(),
        replyTo: replyingTo ? { ...replyingTo } : null,
      };

      setMessages((previous) => [...previous, newMessage]);

      sendChatMessage(newMessage);

      setInputMessage("");
      setReplyingTo(null);
      setShowEmojiPicker(false);
    },
    [inputMessage, roomId, replyingTo]
  );

  /*
   * DELETE MESSAGE
   */
  const handleDeleteMessage = useCallback(
    (messageId: string) => {
      setMessages((previous) =>
        previous.filter((message) => message.id !== messageId)
      );

      deleteChatMessage({
        roomId,
        messageId,
      });
    },
    [roomId]
  );

  /*
   * COPY MESSAGE
   */
  const handleCopyMessage = useCallback(
    (text: string, messageId: string) => {
      navigator.clipboard.writeText(text);
      setCopiedMsgId(messageId);

      setTimeout(() => {
        setCopiedMsgId(null);
      }, 2000);
    },
    []
  );

  /*
   * NEXT STRANGER
   */
  const handleNextStranger = useCallback(() => {
    if (!roomId) return;

    setIsSearchingNext(true);
    startNextStranger(roomId);
  }, [roomId]);

  /*
   * LEAVE ROOM
   */
  const handleLeaveRoom = useCallback(() => {
    leaveChatRoom(roomId);
    router.push("/dashboard");
  }, [roomId, router]);

  /*
   * COPY ROOM ID
   */
  const handleCopyRoomId = useCallback(() => {
    navigator.clipboard.writeText(roomId);
    setCopiedRoomId(true);

    setTimeout(() => {
      setCopiedRoomId(false);
    }, 2000);
  }, [roomId]);

  /*
   * ADD EMOJI
   */
  const handleAddEmoji = useCallback((emoji: string) => {
    setInputMessage((previous) => previous + emoji);
  }, []);

  /*
   * FILTER EMOJIS
   */
  const filteredEmojis = emojiSearch.trim()
    ? EMOJI_CATEGORIES
        .flatMap((category) => category.emojis)
        .filter((emoji) => emoji.includes(emojiSearch.trim()))
    : EMOJI_CATEGORIES[emojiCategoryIndex].emojis;

  return {
    inputMessage,
    setInputMessage,

    messages,

    copiedRoomId,
    copiedMsgId,

    showEmojiPicker,
    setShowEmojiPicker,

    emojiCategoryIndex,
    setEmojiCategoryIndex,

    emojiSearch,
    setEmojiSearch,

    isSearchingNext,
    replyingTo,
    setReplyingTo,

    messagesEndRef,

    filteredEmojis,
    emojiCategories: EMOJI_CATEGORIES,

    socketId: getSocketId(),

    handleSendMessage,
    handleDeleteMessage,
    handleCopyMessage,
    handleNextStranger,
    handleLeaveRoom,
    handleCopyRoomId,
    handleAddEmoji,
  };
}
