"use client";

import { use, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Send,
  ShieldCheck,
  Smile,
  Loader2,
  Reply,
  Trash2,
  Copy,
  Check,
  UserCheck,
  Sliders,
  Play,
  Star,
  Crown,
  Coins,
  Plus,
  User,
  Video,
  VideoOff,
  MessageCircle,
  X,
  Square,
  Mic,
  MicOff,
  UserPlus,
} from "lucide-react";
import { socket } from "@/lib/socket";
import { SOCKET_EVENTS } from "@/servers/socket/events";

type Props = {
  params: Promise<{
    roomId: string;
  }>;
};

type ReplyPayload = {
  id: string;
  sender: string;
  message: string;
};

type Message = {
  id: string;
  sender: string;
  message: string;
  createdAt: number;
  replyTo?: ReplyPayload | null;
};

type MatchFoundPayload = {
  roomId: string;
  initiator?: boolean;
  isInitiator?: boolean;
  partnerId?: string;
};

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
  ],
};

export default function CombinedVideoChatPage({ params }: Props) {
  const router = useRouter();
  const { roomId: initialRoomId } = use(params);

  const [currentRoomId, setCurrentRoomId] = useState<string>(initialRoomId);
  const currentRoomIdRef = useRef<string>(initialRoomId);
  const skipNextRoomEffectRef = useRef<boolean>(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);
  const pendingOffer = useRef<{
    offer: RTCSessionDescriptionInit;
    roomId: string;
  } | null>(null);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<string>("Initializing...");
  const [isConnected, setIsConnected] = useState(false);
  const [isFriendAdded, setIsFriendAdded] = useState(false);
  const [hideLocalVideo, setHideLocalVideo] = useState(false);

  const [isMuted, setIsMuted] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const isChatVisibleRef = useRef(isChatVisible);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSearchingNext, setIsSearchingNext] = useState(false);
  const [replyingTo, setReplyingTo] = useState<ReplyPayload | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  useEffect(() => {
    currentRoomIdRef.current = currentRoomId;
  }, [currentRoomId]);

  useEffect(() => {
    isChatVisibleRef.current = isChatVisible;
    if (isChatVisible) {
      setUnreadCount(0);
    }
  }, [isChatVisible]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const safePlayVideo = (videoElement: HTMLVideoElement | null) => {
    if (!videoElement) return;
    const playPromise = videoElement.play();
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        if (error.name !== "AbortError") {
          console.warn("Video play interrupted or failed:", error);
        }
      });
    }
  };

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
      safePlayVideo(remoteVideoRef.current);
    }
  }, [remoteStream, isConnected]);

  const ensureLocalStream = async (): Promise<MediaStream | null> => {
    if (localStreamRef.current) {
      if (
        localVideoRef.current &&
        localVideoRef.current.srcObject !== localStreamRef.current
      ) {
        localVideoRef.current.srcObject = localStreamRef.current;
        safePlayVideo(localVideoRef.current);
      }
      return localStreamRef.current;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { max: 30 },
        },
        audio: true,
      });

      localStreamRef.current = stream;
      setLocalStream(stream);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        safePlayVideo(localVideoRef.current);
      }

      return stream;
    } catch (err) {
      console.error("Media error:", err);
      setConnectionStatus("Permission Denied");
      return null;
    }
  };

  const cleanupPeerConnection = () => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.oniceconnectionstatechange = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    pendingCandidates.current = [];
  };

  const createPeerConnection = (
    stream: MediaStream | null,
    roomId: string
  ): RTCPeerConnection => {
    cleanupPeerConnection();

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionRef.current = pc;

    const activeStream = stream || localStreamRef.current;
    if (activeStream) {
      activeStream
        .getTracks()
        .forEach((track) => pc.addTrack(track, activeStream));
    }

    pc.oniceconnectionstatechange = () => {
      setConnectionStatus(pc.iceConnectionState);
      if (
        pc.iceConnectionState === "connected" ||
        pc.iceConnectionState === "completed"
      ) {
        setIsConnected(true);
        setIsSearchingNext(false);
      } else if (
        pc.iceConnectionState === "failed" ||
        pc.iceConnectionState === "disconnected" ||
        pc.iceConnectionState === "closed"
      ) {
        setIsConnected(false);
      }
    };

    pc.ontrack = (event) => {
      const incomingStream =
        event.streams && event.streams[0]
          ? event.streams[0]
          : new MediaStream([event.track]);
      setRemoteStream(incomingStream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = incomingStream;
        safePlayVideo(remoteVideoRef.current);
      }
      setIsConnected(true);
      setIsSearchingNext(false);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          roomId,
          candidate: event.candidate,
        });
      }
    };

    return pc;
  };

  const shouldInitiateOffer = (
    roomId: string,
    payload?: MatchFoundPayload
  ): boolean => {
    if (typeof payload?.initiator === "boolean") return payload.initiator;
    if (typeof payload?.isInitiator === "boolean") return payload.isInitiator;

    if (socket.id && payload?.partnerId) {
      return socket.id < payload.partnerId;
    }

    const roomUsers = roomId.replace(/^room_/, "").split("_");
    if (roomUsers.length >= 2 && socket.id) {
      return socket.id === roomUsers[0];
    }

    // Fallback: agar roomId format mein socket.id nahi hai, toh bhi offer bhejne dein
    return true;
  };

  const sendOffer = async (roomId: string, payload?: MatchFoundPayload) => {
    if (!shouldInitiateOffer(roomId, payload)) return;

    const stream = await ensureLocalStream();
    const pc =
      peerConnectionRef.current &&
      peerConnectionRef.current.signalingState !== "closed"
        ? peerConnectionRef.current
        : createPeerConnection(stream, roomId);

    try {
      if (pc.signalingState !== "stable") return;
      setConnectionStatus("Connecting...");
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });
      await pc.setLocalDescription(offer);
      socket.emit("video-offer", { roomId, offer });
    } catch (err) {
      console.error("Create offer error:", err);
    }
  };

  const processIncomingOffer = async (
    offer: RTCSessionDescriptionInit,
    roomId: string
  ) => {
    const stream = await ensureLocalStream();
    let pc = peerConnectionRef.current;
    if (!pc || pc.signalingState === "closed") {
      pc = createPeerConnection(stream, roomId);
    }

    try {
      if (pc.signalingState === "have-local-offer") {
        // Glare: jiski socket.id badi ho woh rollback karke remote offer accept karega
        await pc.setLocalDescription({ type: "rollback" });
      }

      await pc.setRemoteDescription(new RTCSessionDescription(offer));

      while (pendingCandidates.current.length) {
        const candidate = pendingCandidates.current.shift();
        if (candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
      }

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit("video-answer", { roomId, answer });
    } catch (err) {
      console.error("Offer error:", err);
    }
  };

  // Socket listeners sirf ek baar attach karein
  useEffect(() => {
    async function handleVideoOffer(data: {
      offer: RTCSessionDescriptionInit;
      roomId?: string;
    }) {
      const targetRoom = data.roomId || currentRoomIdRef.current;
      if (!peerConnectionRef.current && !localStreamRef.current) {
        pendingOffer.current = { offer: data.offer, roomId: targetRoom };
        return;
      }
      await processIncomingOffer(data.offer, targetRoom);
    }

    async function handleVideoAnswer(data: {
      answer: RTCSessionDescriptionInit;
    }) {
      const pc = peerConnectionRef.current;
      if (!pc) return;
      try {
        if (pc.signalingState === "stable") return;
        await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        while (pendingCandidates.current.length) {
          const candidate = pendingCandidates.current.shift();
          if (candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(candidate));
          }
        }
      } catch (err) {
        console.error("Answer error:", err);
      }
    }

    async function handleIceCandidate(data: {
      candidate: RTCIceCandidateInit;
    }) {
      const pc = peerConnectionRef.current;
      try {
        if (pc && pc.remoteDescription && pc.remoteDescription.type) {
          await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
        } else {
          pendingCandidates.current.push(data.candidate);
        }
      } catch (err) {
        console.error("ICE candidate error:", err);
      }
    }

    function handleConnect() {
      if (currentRoomIdRef.current) {
        socket.emit("join-room", currentRoomIdRef.current);
      }
    }

    function handleIncomingMessage(data: Message) {
      setMessages((prev) => {
        if (prev.some((msg) => msg.id === data.id)) return prev;
        return [...prev, data];
      });

      if (!isChatVisibleRef.current && data.sender !== socket.id) {
        setUnreadCount((prev) => prev + 1);
      }
    }

    async function handleMatchFound(data: MatchFoundPayload) {
      const prevRoom = currentRoomIdRef.current;
      if (prevRoom && prevRoom !== data.roomId) {
        socket.emit("leave-room", prevRoom);
      }

      cleanupPeerConnection();
      pendingOffer.current = null;

      skipNextRoomEffectRef.current = true;
      currentRoomIdRef.current = data.roomId;
      setCurrentRoomId(data.roomId);

      setIsSearchingNext(false);
      setIsFriendAdded(false);
      setMessages([]);
      setUnreadCount(0);
      setIsConnected(false);
      setRemoteStream(null);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = null;
      }
      setConnectionStatus("Connecting...");

      socket.emit("join-room", data.roomId);

      const stream = await ensureLocalStream();
      createPeerConnection(stream, data.roomId);
      await sendOffer(data.roomId, data);
    }

    if (!socket.connected) socket.connect();
    else handleConnect();

    socket.on("connect", handleConnect);
    socket.on("message", handleIncomingMessage);
    socket.on(SOCKET_EVENTS.MATCH_FOUND || "match-found", handleMatchFound);
    socket.on("video-offer", handleVideoOffer);
    socket.on("video-answer", handleVideoAnswer);
    socket.on("ice-candidate", handleIceCandidate);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("message", handleIncomingMessage);
      socket.off(SOCKET_EVENTS.MATCH_FOUND || "match-found", handleMatchFound);
      socket.off("video-offer", handleVideoOffer);
      socket.off("video-answer", handleVideoAnswer);
      socket.off("ice-candidate", handleIceCandidate);
      cleanupPeerConnection();
    };
  }, []);

  // Initial room ya manual roomId change par setup karein
  useEffect(() => {
    if (!currentRoomId) return;

    if (skipNextRoomEffectRef.current) {
      skipNextRoomEffectRef.current = false;
      return;
    }

    let isMounted = true;
    currentRoomIdRef.current = currentRoomId;
    socket.emit("join-room", currentRoomId);

    const setupRoom = async () => {
      const stream = await ensureLocalStream();
      if (!isMounted) return;

      createPeerConnection(stream, currentRoomId);

      if (pendingOffer.current) {
        const queued = pendingOffer.current;
        pendingOffer.current = null;
        await processIncomingOffer(queued.offer, currentRoomId);
      } else {
        await sendOffer(currentRoomId);
      }
    };

    setupRoom();

    return () => {
      isMounted = false;
    };
  }, [currentRoomId]);

  const handleNextStranger = () => {
    setIsSearchingNext(true);
    setIsConnected(false);
    setIsFriendAdded(false);
    setRemoteStream(null);
    setConnectionStatus("Searching...");

    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }

    pendingOffer.current = null;
    socket.emit("leave-room", currentRoomIdRef.current);
    cleanupPeerConnection();

    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    socket.emit(SOCKET_EVENTS.START_CHAT || "start-chat", {
      token,
      chatType: "video",
      gender: "any",
      isGuest: false,
    });
  };

  const handleStopCall = () => {
    socket.emit("leave-room", currentRoomIdRef.current);
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    pendingOffer.current = null;
    cleanupPeerConnection();
    setIsConnected(false);
    setIsSearchingNext(false);
    setRemoteStream(null);
    setConnectionStatus("Stopped. Click Start to find partner.");
  };

  const handleToggleMute = () => {
    const activeStream = localStreamRef.current || localStream;
    if (activeStream) {
      activeStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
        setIsMuted(!track.enabled);
      });
    }
  };

  const handleToggleLocalVideo = () => {
    const activeStream = localStreamRef.current || localStream;
    if (activeStream) {
      activeStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
        setHideLocalVideo(!track.enabled);
      });
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputMessage.trim();
    if (!trimmed) return;

    const newMessage: Message & { roomId: string } = {
      id: crypto.randomUUID(),
      roomId: currentRoomIdRef.current,
      sender: socket.id || "Self",
      message: trimmed,
      createdAt: Date.now(),
      replyTo: replyingTo ? { ...replyingTo } : null,
    };

    setMessages((prev) => [...prev, newMessage]);
    socket.emit("send-message", newMessage);

    setInputMessage("");
    setReplyingTo(null);
    setShowEmojiPicker(false);
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    socket.emit("delete-message", {
      roomId: currentRoomIdRef.current,
      messageId,
    });
  };

  const handleCopyMessage = (text: string, messageId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(messageId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#F8FAFC] text-slate-800 font-sans overflow-hidden select-none relative">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg border border-white/10">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <header className="flex h-12 lg:h-14 w-full items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-3 lg:px-6 shadow-xs shrink-0 z-50">
        <div className="flex items-center gap-1.5 lg:gap-2">
          <Link
            href="/"
            className="flex shrink-0 items-center transition-transform duration-200 hover:scale-[1.02]"
          >
            <Image
              src="/logo-header.png"
              alt="VChatz"
              width={160}
              height={55}
              priority
              className="h-auto w-[110px] sm:w-[130px] lg:w-[150px]"
            />
          </Link>
        </div>

        {/* DESKTOP OPTIONS */}
        <div className="hidden lg:flex items-center gap-3">
          <button className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-500 to-[#1455e8] px-3.5 py-1 text-xs font-bold text-white shadow-sm hover:scale-105 transition-all">
            <Star className="h-3 w-3 fill-white text-white" />
            <span>Free</span>
          </button>

          <button className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-pink-600 px-3.5 py-1 text-xs font-bold text-white shadow-sm hover:scale-105 transition-all">
            <Crown className="h-3 w-3 fill-white text-white" />
            <span>Plus</span>
          </button>

          <div className="flex items-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 text-xs font-bold text-amber-900 shadow-sm">
            <Coins className="h-3.5 w-3.5 fill-amber-500 text-amber-500 shrink-0" />
            <span>Coins</span>
            <span className="font-extrabold text-slate-900 text-xs bg-amber-200/70 px-1.5 py-0.5 rounded-full">
              120
            </span>
            <button className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-xs hover:scale-110 transition">
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#1455e8] to-purple-600 text-white shadow-sm">
              <User className="h-4 w-4" />
            </div>
            <div className="text-left">
              <p className="text-xs font-bold leading-tight text-slate-900">
                Profile
              </p>
              <p className="text-[9px] text-[#1455e8] font-semibold">
                ID: VCH12345
              </p>
            </div>
          </div>
        </div>

        {/* MOBILE PROFILE TOGGLE BUTTON */}
        <button
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-orange-50 text-[#1455e8] shadow-xs hover:shadow transition-all active:scale-95 lg:hidden"
        >
          {isMobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <User className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* MOBILE MENU DRAWER */}
      <div
        className={`absolute top-12 left-0 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-xl px-4 py-4 shadow-2xl transition-all duration-300 ease-in-out lg:hidden z-40 ${
          isMobileMenuOpen
            ? "translate-y-0 opacity-100 pointer-events-auto block"
            : "-translate-y-4 opacity-0 pointer-events-none hidden"
        }`}
      >
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#1455e8] to-purple-600 text-white shadow-sm">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">My Profile</p>
              <p className="text-[10px] text-[#1455e8] font-semibold">
                ID: VCH12345
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-2 text-xs font-bold text-amber-900 shadow-sm">
            <div className="flex items-center gap-2">
              <Coins className="h-3.5 w-3.5 fill-amber-500 text-amber-500 shrink-0" />
              <span>
                Coins:{" "}
                <strong className="text-slate-900 bg-amber-200/70 px-1.5 py-0.5 rounded-full ml-1">
                  120
                </strong>
              </span>
            </div>
            <button className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-sm hover:scale-105 transition">
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-[#1455e8] py-2 text-xs font-bold text-white shadow-sm">
              <Star className="h-3 w-3 fill-white" />
              <span>Free Plan</span>
            </button>
            <button className="flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-pink-600 py-2 text-xs font-bold text-white shadow-sm">
              <Crown className="h-3 w-3 fill-white" />
              <span>Plus Plan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden p-2 lg:p-3 gap-2 relative">
        <div className="flex flex-1 flex-col gap-2 overflow-hidden justify-between">
          {/* Video Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 transition-all duration-300 flex-1 min-h-0">
            {/* Local Video */}
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-slate-950 shadow-md border border-slate-800">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${
                  hideLocalVideo ? "hidden" : "block"
                }`}
              />
              {hideLocalVideo && (
                <div className="relative w-full h-[250px] sm:h-[350px] md:h-[450px] lg:h-[550px] bg-black">
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-white text-xs font-semibold">
                    Camera is off
                  </div>
                </div>
              )}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-slate-900/80 border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>{" "}
                You
              </div>

              {/* Mute Button & Video Toggle Button on Local Video */}
              <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-slate-950/80 p-1 backdrop-blur-xl border border-white/15 shadow-lg">
                <button
                  onClick={handleToggleMute}
                  title={isMuted ? "Unmute" : "Mute"}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                    isMuted
                      ? "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {isMuted ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isMuted ? "Muted" : "Mute"}
                  </span>
                </button>

                <button
                  onClick={handleToggleLocalVideo}
                  title={hideLocalVideo ? "Turn on Camera" : "Turn off Camera"}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                    hideLocalVideo
                      ? "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {hideLocalVideo ? (
                    <VideoOff className="h-3.5 w-3.5" />
                  ) : (
                    <Video className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remote Video Stream */}
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-slate-950 shadow-md border border-slate-800">
              {(!isConnected || isSearchingNext) && (
                <div className="flex flex-col items-center justify-center text-center p-4">
                  {isSearchingNext ? (
                    <Loader2 className="h-8 w-8 animate-spin text-[#1455e8] mb-2" />
                  ) : null}
                  <p className="text-xs font-semibold text-white">
                    {isSearchingNext
                      ? "Finding your next partner..."
                      : "Connection stopped. Click Start to search."}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5 capitalize">
                    {connectionStatus}
                  </p>
                </div>
              )}

              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`h-full w-full object-cover ${
                  !isConnected || isSearchingNext ? "hidden" : "block"
                }`}
              />

              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-slate-900/80 border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>{" "}
                Partner
              </div>

              {isConnected && !isSearchingNext && (
                <button
                  onClick={() => setIsFriendAdded(!isFriendAdded)}
                  className={`hidden lg:flex absolute bottom-2.5 left-2.5 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md transition shadow-sm ${
                    isFriendAdded
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                      : "bg-slate-900/70 border border-white/15 text-white hover:bg-slate-900/90"
                  }`}
                >
                  {isFriendAdded ? (
                    <>
                      <Check className="h-3 w-3" /> Added
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3 w-3" /> Add Friend
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Action Control Buttons */}
          <div className="grid grid-cols-4 gap-1.5 lg:gap-2 shrink-0">
            {/* Both Button */}
            <button
              onClick={() =>
                showToast("Both gender filter feature is Coming Soon!")
              }
              className="flex items-center justify-between rounded-xl bg-blue-50/90 p-2 lg:p-2.5 text-blue-700 shadow-xs hover:bg-blue-100 transition-all border border-blue-200 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <UserCheck className="h-3.5 w-3.5" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-[10px] lg:text-xs font-bold truncate">
                    Both
                  </p>
                  <p className="text-[8px] text-blue-500 truncate">
                    All Gender
                  </p>
                </div>
              </div>
            </button>

            {/* Settings Button */}
            <button
              onClick={() =>
                showToast("Settings filter feature is Coming Soon!")
              }
              className="flex items-center justify-between rounded-xl bg-white p-2 lg:p-2.5 text-slate-900 shadow-xs hover:bg-slate-50 transition-all border border-slate-200 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                  <Sliders className="h-3.5 w-3.5" />
                </div>
                <div className="text-left min-w-0">
                  <p className="text-[10px] lg:text-xs font-bold truncate">
                    Settings
                  </p>
                  <p className="text-[8px] text-slate-500 truncate">Filter</p>
                </div>
              </div>
            </button>

            {/* Stop Button */}
            <button
              onClick={handleStopCall}
              title="Stop Call"
              style={{ backgroundColor: "#FFBD31" }}
              className="flex items-center justify-center gap-1.5 rounded-xl hover:opacity-90 p-2 lg:p-2.5 text-slate-900 font-bold shadow-xs transition-all border border-amber-300 cursor-pointer"
            >
              <Square className="h-3.5 w-3.5 fill-white text-white" />
              <span className="text-[11px] lg:text-xs font-bold text-white">
                Stop
              </span>
            </button>

            {/* Start / Next Button */}
            <button
              onClick={handleNextStranger}
              disabled={isSearchingNext}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1455e8] hover:bg-blue-700 p-2 lg:p-2.5 text-white font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSearchingNext ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-white text-white" />
              )}
              <div className="text-left min-w-0">
                <p className="text-[10px] lg:text-xs font-bold leading-tight truncate">
                  {isSearchingNext
                    ? "Finding..."
                    : isConnected
                    ? "Next"
                    : "Start"}
                </p>
                <p className="text-[8px] text-blue-100 truncate">
                  {isSearchingNext
                    ? "Please wait"
                    : isConnected
                    ? "Find another"
                    : "Find Partner"}
                </p>
              </div>
            </button>
          </div>

          {/* Banner */}
          <div className="relative w-full h-[50px] sm:h-[58px] lg:h-[65px] overflow-hidden rounded-xl shadow-sm shrink-0 bg-[#090314] flex items-center justify-between px-3">
            <div className="absolute inset-0 z-0 opacity-80 pointer-events-none">
              <Image
                src="/logo-chat-boat.png"
                alt="Banner Background"
                fill
                className="object-cover object-right"
                priority
              />
            </div>

            <div className="relative z-10 flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-pink-600 text-white font-black text-xs rounded-md shadow-md">
                18+
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-[8px] font-extrabold tracking-widest text-pink-300 uppercase">
                  EXCLUSIVE CONTENT
                </span>
                <span className="text-xs font-black text-pink-500 tracking-wide leading-tight">
                  TRY NOW!
                </span>
              </div>
            </div>

            <div className="relative z-10">
              <button
                onClick={() => showToast("Exclusive features are Coming Soon!")}
                className="rounded-lg bg-pink-600 px-3 py-1 text-[10px] font-bold text-white shadow-md hover:bg-pink-700 transition cursor-pointer"
              >
                JOIN NOW
              </button>
            </div>
          </div>
        </div>

        {/* Right Section Chat Box */}
        <div
          className={`
          bg-white shadow-2xl transition-all duration-300 z-30 flex flex-col
          lg:relative lg:w-72 lg:rounded-xl lg:border lg:border-slate-200/80
          ${
            isChatVisible
              ? "flex fixed inset-x-0 bottom-0 h-[45vh] rounded-t-2xl border-t border-slate-200 lg:h-auto"
              : "hidden"
          }
        `}
        >
          <div className="flex items-center justify-between border-b border-slate-100 p-2.5 shrink-0">
            <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5 text-[#1455e8]" /> Chat
            </h2>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>{" "}
                Online
              </div>
              <button
                onClick={() => setIsChatVisible(false)}
                className="p-1 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mx-2 mt-1.5 flex gap-1.5 rounded-lg bg-blue-50/70 p-1.5 text-[10px] text-blue-900 border border-blue-100 shrink-0">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1455e8]" />
            <p className="font-medium leading-tight">
              Be kind. Inappropriate behavior leads to a ban.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-2 min-h-0">
            {messages.map((msg) => {
              const isMe = msg.sender === socket.id;

              return (
                <div
                  key={msg.id}
                  className={`group relative flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  {msg.replyTo && (
                    <div className="mb-1 max-w-[85%] rounded-lg bg-slate-100 px-2 py-1 text-[9px] text-slate-600 border-l-2 border-[#1455e8] truncate">
                      <span className="font-semibold">
                        {msg.replyTo.sender === socket.id ? "You" : "Partner"}:
                      </span>{" "}
                      {msg.replyTo.message}
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    {isMe && (
                      <button
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="p-0.5 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    )}

                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-1.5 text-xs font-medium shadow-xs ${
                        isMe
                          ? "bg-[#1455e8] text-white rounded-br-none"
                          : "bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200/60"
                      }`}
                    >
                      {msg.message}
                    </div>

                    {!isMe && (
                      <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() =>
                            setReplyingTo({
                              id: msg.id,
                              sender: msg.sender,
                              message: msg.message,
                            })
                          }
                          className="p-0.5 text-slate-400 hover:text-slate-700"
                        >
                          <Reply className="h-2.5 w-2.5" />
                        </button>
                        <button
                          onClick={() => handleCopyMessage(msg.message, msg.id)}
                          className="p-0.5 text-slate-400 hover:text-slate-700"
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="h-2.5 w-2.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                  <span className="text-[8px] text-slate-400 mt-0.5 px-1 font-medium">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="p-2 border-t border-slate-100 flex items-center gap-1.5 flex-nowrap bg-white shrink-0"
          >
            <button
              type="button"
              onClick={() => setShowEmojiPicker((p) => !p)}
              className="text-slate-400 hover:text-[#1455e8] p-1 shrink-0 transition"
            >
              <Smile className="h-4 w-4" />
            </button>
            <input
              type="text"
              placeholder="Type a message..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="min-w-0 flex-1 rounded-full bg-slate-50 px-3 py-1 text-xs text-slate-800 border border-slate-200 focus:outline-none focus:border-[#1455e8] transition"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              aria-label="Send message"
              className="flex h-7 w-7 min-w-[28px] items-center justify-center rounded-full bg-[#1455e8] text-white hover:bg-blue-700 disabled:opacity-40 shrink-0 transition cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Floating Chat Icon with Message Indicator (Hidden when chat is open) */}
      {!isChatVisible && (
        <button
          type="button"
          onClick={() => {
            setIsChatVisible(true);
            setUnreadCount(0);
          }}
          className="fixed bottom-10 right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[#1455e8] text-white shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <MessageCircle className="h-5 w-5" />

          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white ring-2 ring-white shadow-md">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Footer */}
      <footer className="flex h-6 w-full items-center justify-between border-t border-slate-200 bg-white px-3 text-[9px] text-slate-400 shrink-0 z-20">
        <p>© 2026 Vchatz. All rights reserved.</p>
        <div className="flex gap-3">
          <a href="#" className="hover:underline">
            Terms
          </a>
          <span>|</span>
          <a href="#" className="hover:underline">
            Privacy
          </a>
        </div>
      </footer>
    </div>
  );
}