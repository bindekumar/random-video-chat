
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
import { getCurrentUser } from "@/lib/auth";

import type {
  ChatMode,
  Gender,
  GenderPreference,
  MatchFoundData,
} from "@/features/matching/types/matching.types";

export function useMatchingViewModel() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [searching, setSearching] = useState(false);
  const [chatType, setChatType] = useState<ChatMode>("text");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [isPremium, setIsPremium] = useState(false);
  const [partnerGenderPreference, setPartnerGenderPreference] =
    useState<GenderPreference>("any");

  const chatTypeRef = useRef<ChatMode>("text");

  // Check the user's currently active subscription.
  useEffect(() => {
    let isMounted = true;

    const checkSubscription = async () => {
      const currentUser = getCurrentUser();

      if (!currentUser?.token || currentUser.isGuest) {
        if (isMounted) {
          setIsPremium(false);
          setPartnerGenderPreference("any");
        }
        return;
      }

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to verify subscription");
        }

        const result = await response.json();
        const activePremium = result?.success === true &&
          result?.user?.isPremium === true;

        if (isMounted) {
          setIsPremium(activePremium);

          if (!activePremium) {
            setPartnerGenderPreference("any");
          }
        }
      } catch (error) {
        console.error("Subscription check failed:", error);

        if (isMounted) {
          setIsPremium(false);
          setPartnerGenderPreference("any");
        }
      }
    };

    checkSubscription();

    return () => {
      isMounted = false;
    };
  }, []);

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

      const selectedPreference: GenderPreference = isPremium
        ? partnerGenderPreference
        : "any";

      setChatType(mode);
      chatTypeRef.current = mode;
      setSearching(true);

      startMatching(
        username,
        gender,
        mode,
        selectedPreference
      );
    },
    [
      searching,
      username,
      gender,
      agreedToTerms,
      isPremium,
      partnerGenderPreference,
    ]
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

    isPremium,
    partnerGenderPreference,
    setPartnerGenderPreference,

    handleStartChat,
    handleCancelSearch,
  };
}
