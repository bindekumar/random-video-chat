
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { socket } from "@/lib/socket";
import { getCurrentUser } from "@/lib/auth";

import {
  connectVideoSocket,
  joinVideoRoom,
  leaveVideoRoom,
  sendVideoOffer,
  sendVideoAnswer,
  sendIceCandidate,
  sendVideoChatMessage,
  deleteVideoChatMessage,
  startNextVideoStranger,
  subscribeVideoEvents,
  getVideoSocketId,
} from "@/features/video-call/services/video-call.service";

import { ICE_SERVERS } from "@/features/video-call/constants/video-call.constants";

import type {
  VideoMessage,
  MatchFoundPayload,
  VideoOfferPayload,
  VideoAnswerPayload,
  IceCandidatePayload,
  VideoReplyPayload,
} from "@/features/video-call/types/video-call.types";

import type { GenderPreference } from "@/features/matching/types/matching.types";

type PremiumPrompt = "login" | "upgrade" | "filter" | null;

export function useVideoCallViewModel(initialRoomId: string) {
  const [currentRoomId, setCurrentRoomId] = useState(initialRoomId);
  const [partnerUsername, setPartnerUsername] = useState("Stranger");
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  const [connectionStatus, setConnectionStatus] = useState("Initializing...");
  const [isConnected, setIsConnected] = useState(false);
  const [isFriendAdded, setIsFriendAdded] = useState(false);
  const [hideLocalVideo, setHideLocalVideo] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [isChatVisible, setIsChatVisible] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<VideoMessage[]>([]);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSearchingNext, setIsSearchingNext] = useState(false);
  const [replyingTo, setReplyingTo] = useState<VideoReplyPayload | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Account and subscription information
  const [currentUsername, setCurrentUsername] = useState("Guest");
  const [planName, setPlanName] = useState("Free Plan");
  const [isGuest, setIsGuest] = useState(true);
  const [isPremium, setIsPremium] = useState(false);

  // Premium gender filter
  const [partnerGenderPreference, setPartnerGenderPreference] =
    useState<GenderPreference>("any");

  const [premiumPrompt, setPremiumPrompt] = useState<PremiumPrompt>(null);

  const currentRoomIdRef = useRef(initialRoomId);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingOfferRef = useRef<VideoOfferPayload | null>(null);
  const isChatVisibleRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const socketId = getVideoSocketId();

  // Load current user and verify subscription from the server.
  useEffect(() => {
    let active = true;

    const loadAccount = async () => {
      const currentUser = getCurrentUser();

      if (!active) return;

      setCurrentUsername(currentUser.username || "Guest");
      setIsGuest(currentUser.isGuest);

      if (!currentUser.token || currentUser.isGuest) {
        setIsPremium(false);
        setPlanName("Free Plan");
        setPartnerGenderPreference("any");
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

        const result = await response.json();

        if (!active) return;

        if (!response.ok || !result.success) {
          setIsPremium(false);
          setPlanName("Free Plan");
          setPartnerGenderPreference("any");
          return;
        }

        const premium = result.user?.isPremium === true;
        const activePlan = result.user?.subscription?.plan;

        setCurrentUsername(
          result.user?.username || currentUser.username || "User"
        );

        setIsPremium(premium);
        setPlanName(
          premium && activePlan?.name
            ? activePlan.name
            : "Free Plan"
        );

        if (!premium) {
          setPartnerGenderPreference("any");

          sessionStorage.setItem(
            "vchatz_partner_gender_preference",
            "any"
          );
        } else {
          const saved = sessionStorage.getItem(
            "vchatz_partner_gender_preference"
          );

          if (
            saved === "female" ||
            saved === "male" ||
            saved === "any"
          ) {
            setPartnerGenderPreference(saved);
          } else {
            setPartnerGenderPreference("any");
          }
        }
      } catch (error) {
        console.error("Load video account error:", error);

        if (active) {
          setIsPremium(false);
          setPlanName("Free Plan");
          setPartnerGenderPreference("any");
        }
      }
    };

    void loadAccount();

    return () => {
      active = false;
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  }, []);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }, []);

  const safePlayVideo = useCallback(
    async (element: HTMLVideoElement | null) => {
      if (!element) return;

      try {
        await element.play();
      } catch {
        // Browser autoplay restrictions are handled silently.
      }
    },
    []
  );

  const ensureLocalStream = useCallback(async () => {
    if (localStreamRef.current) {
      return localStreamRef.current;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: {
          width: 640,
          height: 480,
          frameRate: 30,
        },
      });

      localStreamRef.current = stream;

      if (mountedRef.current) {
        setLocalStream(stream);
      }

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        await safePlayVideo(localVideoRef.current);
      }

      return stream;
    } catch (error) {
      console.error("Camera/Microphone error:", error);
      setConnectionStatus("Camera or microphone unavailable");
      showToast("Please allow camera and microphone access.");
      return null;
    }
  }, [safePlayVideo, showToast]);

  const cleanupPeerConnection = useCallback(() => {
    const peer = peerConnectionRef.current;

    if (peer) {
      peer.ontrack = null;
      peer.onicecandidate = null;
      peer.onconnectionstatechange = null;
      peer.oniceconnectionstatechange = null;
      peer.close();
      peerConnectionRef.current = null;
    }

    setRemoteStream(null);

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    pendingCandidatesRef.current = [];
    pendingOfferRef.current = null;
  }, []);

  const processPendingCandidates = useCallback(async () => {
    const peer = peerConnectionRef.current;

    if (!peer || !peer.remoteDescription) return;

    const candidates = [...pendingCandidatesRef.current];
    pendingCandidatesRef.current = [];

    for (const candidate of candidates) {
      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.error("ICE candidate error:", error);
      }
    }
  }, []);

  const createPeerConnection = useCallback(
    (stream: MediaStream) => {
      cleanupPeerConnection();

      const peer = new RTCPeerConnection(ICE_SERVERS);
      peerConnectionRef.current = peer;

      stream.getTracks().forEach((track) => {
        peer.addTrack(track, stream);
      });

      peer.ontrack = (event) => {
        const incomingStream = event.streams[0];

        if (!incomingStream) return;

        setRemoteStream(incomingStream);

        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = incomingStream;
          void safePlayVideo(remoteVideoRef.current);
        }
      };

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          sendIceCandidate({
            roomId: currentRoomIdRef.current,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      peer.onconnectionstatechange = () => {
        const status = peer.connectionState;

        if (status === "connected") {
          setIsConnected(true);
          setIsSearchingNext(false);
          setConnectionStatus("Connected");
        } else if (status === "connecting") {
          setConnectionStatus("Connecting...");
        } else if (status === "disconnected") {
          setIsConnected(false);
          setConnectionStatus("Disconnected");
        } else if (status === "failed") {
          setIsConnected(false);
          setConnectionStatus("Connection failed");
        } else if (status === "closed") {
          setIsConnected(false);
        }
      };

      peer.oniceconnectionstatechange = () => {
        if (peer.iceConnectionState === "failed") {
          void peer.restartIce();
        }
      };

      return peer;
    },
    [cleanupPeerConnection, safePlayVideo]
  );

  const shouldInitiateOffer = useCallback((data?: MatchFoundPayload) => {
    if (typeof data?.initiator === "boolean") return data.initiator;
    if (typeof data?.isInitiator === "boolean") return data.isInitiator;
    return true;
  }, []);

  const createAndSendOffer = useCallback(async () => {
    const peer = peerConnectionRef.current;

    if (!peer || peer.signalingState !== "stable") return;

    try {
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);

      sendVideoOffer({
        roomId: currentRoomIdRef.current,
        offer,
      });
    } catch (error) {
      console.error("Create video offer error:", error);
    }
  }, []);

  const processIncomingOffer = useCallback(
    async (data: VideoOfferPayload) => {
      const stream = localStreamRef.current;

      if (!stream) {
        pendingOfferRef.current = data;
        return;
      }

      let peer = peerConnectionRef.current;

      if (!peer) {
        peer = createPeerConnection(stream);
      }

      try {
        if (peer.signalingState !== "stable") {
          await peer.setLocalDescription({ type: "rollback" });
        }

        await peer.setRemoteDescription(
          new RTCSessionDescription(data.offer)
        );

        await processPendingCandidates();

        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);

        sendVideoAnswer({
          roomId: currentRoomIdRef.current,
          answer,
        });
      } catch (error) {
        console.error("Incoming video offer error:", error);
      }
    },
    [createPeerConnection, processPendingCandidates]
  );

  const handleVideoAnswer = useCallback(
    async (data: VideoAnswerPayload) => {
      const peer = peerConnectionRef.current;

      if (!peer) return;

      try {
        if (peer.signalingState === "have-local-offer") {
          await peer.setRemoteDescription(
            new RTCSessionDescription(data.answer)
          );
          await processPendingCandidates();
        }
      } catch (error) {
        console.error("Video answer error:", error);
      }
    },
    [processPendingCandidates]
  );

  const handleIceCandidate = useCallback(
    async (data: IceCandidatePayload) => {
      const peer = peerConnectionRef.current;

      if (!peer || !peer.remoteDescription) {
        pendingCandidatesRef.current.push(data.candidate);
        return;
      }

      try {
        await peer.addIceCandidate(
          new RTCIceCandidate(data.candidate)
        );
      } catch (error) {
        console.error("Add ICE candidate error:", error);
      }
    },
    []
  );

  const handleMatchFound = useCallback(
    async (data: MatchFoundPayload) => {
      if (!data?.roomId) return;

      const oldRoomId = currentRoomIdRef.current;

      if (oldRoomId && oldRoomId !== data.roomId) {
        leaveVideoRoom(oldRoomId);
      }

      cleanupPeerConnection();

      currentRoomIdRef.current = data.roomId;
      setCurrentRoomId(data.roomId);

      setPartnerUsername(
        data.partner?.username?.trim() || "Stranger"
      );

      setMessages([]);
      setReplyingTo(null);
      setIsFriendAdded(false);
      setIsConnected(false);
      setIsSearchingNext(false);
      setConnectionStatus("Connecting...");

      joinVideoRoom(data.roomId);

      const stream = await ensureLocalStream();

      if (!stream) return;

      createPeerConnection(stream);

      if (shouldInitiateOffer(data)) {
        await createAndSendOffer();
      } else if (pendingOfferRef.current) {
        const pending = pendingOfferRef.current;
        pendingOfferRef.current = null;
        await processIncomingOffer(pending);
      }
    },
    [
      cleanupPeerConnection,
      ensureLocalStream,
      createPeerConnection,
      shouldInitiateOffer,
      createAndSendOffer,
      processIncomingOffer,
    ]
  );

  const handleIncomingMessage = useCallback(
    (message: VideoMessage) => {
      if (message.roomId && message.roomId !== currentRoomIdRef.current) {
        return;
      }

      setMessages((previous) => {
        if (previous.some((item) => item.id === message.id)) {
          return previous;
        }

        return [...previous, message];
      });

      if (message.sender !== socket.id && !isChatVisibleRef.current) {
        setUnreadCount((count) => count + 1);
      }

      scrollToBottom();
    },
    [scrollToBottom]
  );

  const handleMessageDeleted = useCallback((messageId: string) => {
    setMessages((previous) =>
      previous.filter((message) => message.id !== messageId)
    );
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    connectVideoSocket();

    const unsubscribe = subscribeVideoEvents({
      onConnect: () => {
        joinVideoRoom(currentRoomIdRef.current);
      },
      onMessage: handleIncomingMessage,
      onMatchFound: handleMatchFound,
      onVideoOffer: (data) => {
        if (data.roomId && data.roomId !== currentRoomIdRef.current) return;
        void processIncomingOffer(data);
      },
      onVideoAnswer: (data) => {
        if (data.roomId && data.roomId !== currentRoomIdRef.current) return;
        void handleVideoAnswer(data);
      },
      onIceCandidate: (data) => {
        if (data.roomId && data.roomId !== currentRoomIdRef.current) return;
        void handleIceCandidate(data);
      },
      onMessageDeleted: handleMessageDeleted,
    });

    return () => {
      unsubscribe();
    };
  }, [
    handleIncomingMessage,
    handleMatchFound,
    processIncomingOffer,
    handleVideoAnswer,
    handleIceCandidate,
    handleMessageDeleted,
  ]);

  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      connectVideoSocket();
      joinVideoRoom(initialRoomId);

      const stream = await ensureLocalStream();

      if (cancelled || !stream) return;

      createPeerConnection(stream);

      const pending = pendingOfferRef.current;

      if (pending) {
        pendingOfferRef.current = null;
        await processIncomingOffer(pending);
      }
    };

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [
    initialRoomId,
    ensureLocalStream,
    createPeerConnection,
    processIncomingOffer,
  ]);

  useEffect(() => {
    isChatVisibleRef.current = isChatVisible;
  }, [isChatVisible]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleNextStranger = useCallback(() => {
    if (isSearchingNext) return;

    setIsSearchingNext(true);
    setIsConnected(false);
    setConnectionStatus("Finding next partner...");
    setMessages([]);
    setReplyingTo(null);
    setIsFriendAdded(false);
    setPartnerUsername("Searching...");

    cleanupPeerConnection();
    startNextVideoStranger(currentRoomIdRef.current);
  }, [cleanupPeerConnection, isSearchingNext]);

  const handleStopCall = useCallback(() => {
    leaveVideoRoom(currentRoomIdRef.current);
    cleanupPeerConnection();

    setIsSearchingNext(false);
    setIsConnected(false);
    setConnectionStatus("Stopped. Click Start to find partner.");
  }, [cleanupPeerConnection]);

  const handleToggleMute = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;

    const nextMuted = !isMuted;

    stream.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });

    setIsMuted(nextMuted);
  }, [isMuted]);

  const handleToggleLocalVideo = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;

    const nextHidden = !hideLocalVideo;

    stream.getVideoTracks().forEach((track) => {
      track.enabled = !nextHidden;
    });

    setHideLocalVideo(nextHidden);
  }, [hideLocalVideo]);

  const handleSendMessage = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      const messageText = inputMessage.trim();

      if (!messageText || !currentRoomIdRef.current) return;

      const message: VideoMessage = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        roomId: currentRoomIdRef.current,
        sender: socket.id || "Self",
        message: messageText,
        createdAt: Date.now(),
        replyTo: replyingTo,
      };

      setMessages((previous) => [...previous, message]);

      sendVideoChatMessage({
        ...message,
        roomId: currentRoomIdRef.current,
      });

      setInputMessage("");
      setReplyingTo(null);
      scrollToBottom();
    },
    [inputMessage, replyingTo, scrollToBottom]
  );

  const handleDeleteMessage = useCallback((messageId: string) => {
    setMessages((previous) =>
      previous.filter((message) => message.id !== messageId)
    );

    deleteVideoChatMessage({
      roomId: currentRoomIdRef.current,
      messageId,
    });
  }, []);

  const handleCopyMessage = useCallback(
    async (message: string, messageId: string) => {
      try {
        await navigator.clipboard.writeText(message);
        setCopiedMsgId(messageId);

        if (copiedTimerRef.current) {
          clearTimeout(copiedTimerRef.current);
        }

        copiedTimerRef.current = setTimeout(() => {
          setCopiedMsgId(null);
        }, 1500);
      } catch {
        showToast("Unable to copy message.");
      }
    },
    [showToast]
  );

  const handleSetReply = useCallback((message: VideoReplyPayload) => {
    setReplyingTo(message);
  }, []);

  const handleOpenChat = useCallback(() => {
    setIsChatVisible(true);
    setUnreadCount(0);
  }, []);

  const handleCloseChat = useCallback(() => {
    setIsChatVisible(false);
  }, []);

  // Open premium filter or show the appropriate account prompt.
  const handleOpenGenderFilter = useCallback(() => {
    if (isGuest) {
      setPremiumPrompt("login");
      return;
    }

    if (!isPremium) {
      setPremiumPrompt("upgrade");
      return;
    }

    setPremiumPrompt("filter");
  }, [isGuest, isPremium]);

  // Save the selected preference for Next Stranger.
  const handleSelectGenderPreference = useCallback(
    (preference: GenderPreference) => {
      if (!isPremium) return;

      setPartnerGenderPreference(preference);

      sessionStorage.setItem(
        "vchatz_partner_gender_preference",
        preference
      );

      setPremiumPrompt(null);

      showToast(
        preference === "any"
          ? "All gender filter selected."
          : `${preference === "female" ? "Female" : "Male"} filter selected.`
      );
    },
    [isPremium, showToast]
  );

  useEffect(() => {
    return () => {
      mountedRef.current = false;

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);

      cleanupPeerConnection();

      localStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      localStreamRef.current = null;
    };
  }, [cleanupPeerConnection]);

  return {
    currentRoomId,
    partnerUsername,
    localStream,
    remoteStream,
    connectionStatus,
    isConnected,
    isFriendAdded,
    setIsFriendAdded,
    hideLocalVideo,
    isMuted,
    isChatVisible,
    setIsChatVisible,
    unreadCount,
    setUnreadCount,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    inputMessage,
    setInputMessage,
    messages,
    copiedMsgId,
    showEmojiPicker,
    setShowEmojiPicker,
    isSearchingNext,
    replyingTo,
    setReplyingTo,
    toastMessage,
    socketId,
    localVideoRef,
    remoteVideoRef,
    messagesEndRef,
    showToast,
    handleNextStranger,
    handleStopCall,
    handleToggleMute,
    handleToggleLocalVideo,
    handleSendMessage,
    handleDeleteMessage,
    handleCopyMessage,
    handleSetReply,
    handleOpenChat,
    handleCloseChat,

    // Account and subscription
    currentUsername,
    planName,
    isGuest,
    isPremium,

    // Gender filter
    partnerGenderPreference,
    premiumPrompt,
    setPremiumPrompt,
    handleOpenGenderFilter,
    handleSelectGenderPreference,
  };
}
