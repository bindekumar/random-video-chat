
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { socket } from "@/lib/socket";
import { SOCKET_EVENTS } from "@/servers/socket/events";

import { userDashboardService } from "../services/user-dashboard.service";
import type {
  ChatMode,
  DashboardUser,
} from "../types/user-dashboard.types";

interface MatchFoundData {
  roomId: string;
  partner?: {
    username: string;
  };
}

export function useUserDashboardViewModel() {
  const router = useRouter();

  const [user, setUser] = useState<DashboardUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [activeUsersCount, setActiveUsersCount] = useState(0);
  const [searchingMode, setSearchingMode] = useState<ChatMode | null>(null);

  const searchingModeRef = useRef<ChatMode | null>(null);

  // Load logged-in user
  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        setLoading(false);
        return;
      }

      try {
        const response = await userDashboardService.getUserProfile(token);

        if (isMounted) {
          setUser(response.user);
        }
      } catch (error) {
        console.error("Dashboard profile error:", error);

        localStorage.removeItem("token");
        router.replace("/login");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadUser();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // Socket connection and online users
  useEffect(() => {
    if (!user) return;

    const handleConnect = () => {
      console.log("Dashboard socket connected:", socket.id);

      socket.emit(SOCKET_EVENTS.USER_ONLINE, {
        userId: user._id,
        username: user.username,
      });
    };

    const handleOnlineUsers = (users: unknown) => {
      if (Array.isArray(users)) {
        setActiveUsersCount(users.length);
      }
    };

    const handleWaiting = () => {
      console.log("Waiting for a chat partner...");
    };

    const handleMatchFound = (data: MatchFoundData) => {
      if (!data?.roomId) return;

      const mode = searchingModeRef.current;

      searchingModeRef.current = null;
      setSearchingMode(null);

      if (mode === "video") {
        router.push(`/video/${data.roomId}`);
      } else {
        router.push(`/chat/${data.roomId}`);
      }
    };

    socket.on("connect", handleConnect);
    socket.on(SOCKET_EVENTS.ONLINE_USERS, handleOnlineUsers);
    socket.on(SOCKET_EVENTS.WAITING, handleWaiting);
    socket.on(SOCKET_EVENTS.MATCH_FOUND, handleMatchFound);

    if (socket.connected) {
      handleConnect();
    } else {
      socket.connect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off(SOCKET_EVENTS.ONLINE_USERS, handleOnlineUsers);
      socket.off(SOCKET_EVENTS.WAITING, handleWaiting);
      socket.off(SOCKET_EVENTS.MATCH_FOUND, handleMatchFound);
    };
  }, [user, router]);

  // Start text or video matching
  const startSearching = useCallback(
    (mode: ChatMode) => {
      if (!user || searchingModeRef.current !== null) return;

      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      searchingModeRef.current = mode;
      setSearchingMode(mode);

      const emitStartChat = () => {
        socket.emit(SOCKET_EVENTS.START_CHAT, {
          token,
          userId: user._id,
          username: user.username,
          type: mode,
          gender: "any",
          isGuest: false,
        });
      };

      if (socket.connected) {
        emitStartChat();
      } else {
        socket.connect();
        socket.once("connect", emitStartChat);
      }
    },
    [user, router]
  );

  // Cancel matching
  const cancelSearching = useCallback(() => {
    searchingModeRef.current = null;
    setSearchingMode(null);

    if (socket.connected) {
      socket.emit(SOCKET_EVENTS.LEAVE_QUEUE);
    }
  }, []);

  // Logout
  const logout = useCallback(async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    const token = localStorage.getItem("token");

    try {
      if (token) {
        await userDashboardService.logout(token);
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      socket.disconnect();

      localStorage.removeItem("token");
      searchingModeRef.current = null;
      setSearchingMode(null);
      setUser(null);

      router.replace("/login");
    }
  }, [isLoggingOut, router]);

  return {
    user,
    loading,
    isLoggingOut,
    activeUsersCount,
    searchingMode,
    startSearching,
    cancelSearching,
    logout,
  };
}
