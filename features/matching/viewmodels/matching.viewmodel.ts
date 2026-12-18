"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  cancelMatching,
  connectMatchingSocket,
  startMatching,
  subscribeMatchingEvents,
} from "@/features/matching/services/matching.service";

import { validateMatchingInput } from "@/features/matching/validations/matching.validation";

import type {
  ChatMode,
  Gender,
  MatchFoundData,
} from "@/features/matching/types/matching.types";

export function useMatchingViewModel() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [searching, setSearching] = useState(false);
  const [chatType, setChatType] = useState<ChatMode>("text");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const chatTypeRef = useRef<ChatMode>("text");

  useEffect(() => {
    chatTypeRef.current = chatType;
  }, [chatType]);

  useEffect(() => {
    connectMatchingSocket();

    const unsubscribe = subscribeMatchingEvents({
      onConnect: () => {
        console.log("Socket Connected");
      },

      onWaiting: () => {
        setSearching(true);
      },

      onMatchFound: (data: MatchFoundData) => {
        setSearching(false);

        const currentMode = chatTypeRef.current;

        if (currentMode === "video") {
          router.push(
            `/video/${data.roomId}?initiator=${
              data.initiator ? "true" : "false"
            }`
          );
          return;
        }

        router.push(`/chat/${data.roomId}`);
      },
    });

    return unsubscribe;
  }, [router]);

  const handleStartChat = useCallback(
    (mode: ChatMode) => {
      if (searching) return;

      const validationError = validateMatchingInput({
        username,
        gender,
        mode,
        agreedToTerms,
      });

      if (validationError) {
        return;
      }

      setChatType(mode);
      chatTypeRef.current = mode;

      setSearching(true);

      startMatching(username, gender, mode);
    },
    [searching, username, gender, agreedToTerms]
  );

  const handleCancelSearch = useCallback(() => {
    setSearching(false);
    cancelMatching();
  }, []);

  return {
    username,
    setUsername,
    gender,
    setGender,
    searching,
    chatType,
    agreedToTerms,
    setAgreedToTerms,
    handleStartChat,
    handleCancelSearch,
  };
}