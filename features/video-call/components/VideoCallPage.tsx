
"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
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
  User,
  Video,
  VideoOff,
  MessageCircle,
  X,
  Square,
  Mic,
  MicOff,
  UserPlus,
  LogIn,
  LogOut,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

import { useVideoCallViewModel } from "@/features/video-call/viewmodels/video-call.viewmodel";
import VideoSubscriptionModal from "@/features/video-call/components/VideoSubscriptionModal";

interface Props {
  params: Promise<{
    roomId: string;
  }>;
}

type VideoCallExperienceProps = {
  initialRoomId: string;
};

// Existing video route: /video/[roomId]
export default function VideoCallPage({ params }: Props) {
  const { roomId } = use(params);

  return <VideoCallExperience initialRoomId={roomId} />;
}

// Reusable Video Calling page for /dashboard and /video/[roomId].
export function VideoCallExperience({
  initialRoomId,
}: VideoCallExperienceProps) {
  const vm = useVideoCallViewModel(initialRoomId);
  const router = useRouter();

  const [isDesktopProfileOpen, setIsDesktopProfileOpen] =
    useState(false);

  // LOGOUT
  const handleLogout = () => {
    vm.handleStopCall();

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("vchatz_partner_gender_preference");

    setIsDesktopProfileOpen(false);
    vm.setIsMobileMenuOpen(false);

    router.replace("/");
  };

  const formatPlanDate = (date?: string | null) => {
    if (!date) return "Lifetime";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const genderOptions = [
    {
      value: "female",
      label: "Female",
      description: "Connect with female users",
    },
    {
      value: "male",
      label: "Male",
      description: "Connect with male users",
    },
    {
      value: "any",
      label: "All Gender",
      description: "Connect with everyone",
    },
  ] as const;

  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-slate-100">
      {/* TOAST */}
      {vm.toastMessage && (
        <div className="fixed left-1/2 top-16 z-[100] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          {vm.toastMessage}
        </div>
      )}

      {/* HEADER */}
      <header className="relative z-50 flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 shadow-sm">
        <div className="flex items-center gap-2">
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
        <div className="hidden items-center gap-3 lg:flex">
          {/* CURRENT PLAN */}
          <div className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5">
            {vm.isPremium ? (
              <Crown className="h-4 w-4 text-amber-500" />
            ) : (
              <Star className="h-4 w-4 text-blue-600" />
            )}

            <span className="text-xs font-bold text-slate-800">
              {vm.planName || "Free Plan"}
            </span>
          </div>

          {/* UPCOMING PLAN */}
          {vm.hasUpcomingPlan && (
            <div className="flex max-w-[250px] items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5">
              <CalendarDays className="h-4 w-4 shrink-0 text-emerald-600" />

              <div className="min-w-0">
                <p className="truncate text-[10px] font-extrabold text-emerald-800">
                  Next: {vm.upcomingPlanName}
                </p>

                <p className="text-[9px] text-emerald-700">
                  Starts: {formatPlanDate(vm.upcomingPlanStartsAt)}
                </p>
              </div>
            </div>
          )}

          {/* PLUS BUTTON */}
          <button
            type="button"
            onClick={vm.handleOpenSubscription}
            className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-90"
          >
            <Crown className="h-3.5 w-3.5" />
            PLUS
          </button>

          {/* DESKTOP PROFILE */}
          <div className="relative border-l border-slate-200 pl-3">
            <button
              type="button"
              onClick={() =>
                setIsDesktopProfileOpen((previous) => !previous)
              }
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#1455e8] to-purple-600 text-white">
                <User className="h-4 w-4" />
              </div>

              <div className="max-w-[150px] text-left">
                <p className="truncate text-xs font-bold text-slate-900">
                  {vm.currentUsername || "Guest"}
                </p>

                <p className="text-[10px] font-semibold text-slate-500">
                  {vm.isGuest ? "Guest User" : "VChatz Member"}
                </p>
              </div>
            </button>

            {isDesktopProfileOpen && !vm.isGuest && (
              <div className="absolute right-0 top-full z-[100] mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {vm.currentUsername || "User"}
                  </p>

                  <p className="text-xs text-slate-500">
                    {vm.planName || "Free Plan"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        {/* MOBILE PLUS AND PROFILE */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={vm.handleOpenSubscription}
            className="flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-3 text-xs font-bold text-white shadow-sm transition hover:opacity-90 active:scale-95"
          >
            <Crown className="h-4 w-4" />
            PLUS
          </button>

          {/* PROFILE BUTTON */}
          <button
            type="button"
            onClick={() =>
              vm.setIsMobileMenuOpen((previous) => !previous)
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-orange-50 text-[#1455e8] shadow-xs transition-all hover:shadow active:scale-95"
          >
            {vm.isMobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <User className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* MOBILE PROFILE MENU */}
      <div
        className={`absolute left-0 top-12 z-40 w-full border-b border-slate-200/80 bg-white/95 px-4 py-4 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out lg:hidden ${
          vm.isMobileMenuOpen
            ? "pointer-events-auto block translate-y-0 opacity-100"
            : "pointer-events-none hidden -translate-y-4 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-3">
          {/* USER PROFILE */}
          <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#1455e8] to-purple-600 text-white">
              <User className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {vm.currentUsername || "Guest"}
              </p>

              <p className="text-[10px] font-semibold text-slate-500">
                {vm.isGuest ? "Guest User" : "VChatz Member"}
              </p>
            </div>
          </div>

          {/* CURRENT PLAN */}
          <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5">
            <div className="flex items-center gap-2">
              {vm.isPremium ? (
                <Crown className="h-4 w-4 text-amber-500" />
              ) : (
                <Star className="h-4 w-4 text-blue-600" />
              )}

              <div>
                <p className="text-[9px] font-semibold uppercase text-blue-500">
                  Current Plan
                </p>

                <span className="text-xs font-bold text-slate-800">
                  {vm.planName || "Free Plan"}
                </span>
              </div>
            </div>

            {vm.isPremium && (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            )}
          </div>

          {/* UPCOMING PLAN */}
          {vm.hasUpcomingPlan && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 shrink-0 text-emerald-600" />

                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase text-emerald-600">
                    Upcoming Plan
                  </p>

                  <p className="truncate text-sm font-extrabold text-emerald-800">
                    {vm.upcomingPlanName}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2 border-t border-emerald-200 pt-2">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-emerald-700">
                    Start Date
                  </span>

                  <span className="font-bold text-emerald-900">
                    {formatPlanDate(vm.upcomingPlanStartsAt)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-emerald-700">
                    Expiry Date
                  </span>

                  <span className="font-bold text-emerald-900">
                    {formatPlanDate(vm.upcomingPlanExpiresAt)}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-[10px] leading-4 text-emerald-700">
                Your next subscription will start automatically after
                your current plan expires.
              </p>
            </div>
          )}

          {/* MOBILE LOGOUT - ONLY LOGGED IN USERS */}
          {!vm.isGuest && (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          )}

          <p className="text-center text-[10px] text-slate-400">
            Tap PLUS in the header to view subscription plans.
          </p>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="relative flex flex-1 gap-2 overflow-hidden p-2 lg:gap-2 lg:p-3">
        <div className="flex flex-1 flex-col justify-between gap-2 overflow-hidden">
          {/* VIDEO GRID */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-2 transition-all duration-300 lg:grid-cols-2">
            {/* LOCAL VIDEO */}
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-md">
              <video
                ref={vm.localVideoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full object-cover ${
                  vm.hideLocalVideo ? "hidden" : "block"
                }`}
              />

              {vm.hideLocalVideo && (
                <div className="relative h-[250px] w-full bg-black sm:h-[350px] md:h-[450px] lg:h-[550px]">
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-xs font-semibold text-white">
                    Camera is off
                  </div>
                </div>
              )}

              <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                You
              </div>

              {/* LOCAL VIDEO CONTROLS */}
              <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/80 p-1 shadow-lg backdrop-blur-xl">
                <button
                  type="button"
                  onClick={vm.handleToggleMute}
                  title={vm.isMuted ? "Unmute" : "Mute"}
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                    vm.isMuted
                      ? "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {vm.isMuted ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}

                  <span className="hidden sm:inline">
                    {vm.isMuted ? "Muted" : "Mute"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={vm.handleToggleLocalVideo}
                  title={
                    vm.hideLocalVideo
                      ? "Turn on Camera"
                      : "Turn off Camera"
                  }
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition-all ${
                    vm.hideLocalVideo
                      ? "bg-gradient-to-r from-rose-600 to-red-500 text-white shadow-sm"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {vm.hideLocalVideo ? (
                    <VideoOff className="h-3.5 w-3.5" />
                  ) : (
                    <Video className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* REMOTE VIDEO */}
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-md">
              {(!vm.isConnected || vm.isSearchingNext) && (
                <div className="flex flex-col items-center justify-center p-4 text-center">
                  {vm.isSearchingNext && (
                    <Loader2 className="mb-2 h-8 w-8 animate-spin text-[#1455e8]" />
                  )}

                  <p className="text-xs font-semibold text-white">
                    {vm.isSearchingNext
                      ? "Finding your next partner..."
                      : "Connection stopped. Click Start to search."}
                  </p>

                  <p className="mt-0.5 text-[10px] capitalize text-slate-400">
                    {vm.connectionStatus}
                  </p>
                </div>
              )}

              <video
                ref={vm.remoteVideoRef}
                autoPlay
                playsInline
                className={`h-full w-full object-cover ${
                  !vm.isConnected || vm.isSearchingNext
                    ? "hidden"
                    : "block"
                }`}
              />

              {/* PARTNER USERNAME */}
              <div className="absolute left-2.5 top-2.5 flex max-w-[85%] items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />

                <span className="truncate">
                  {vm.partnerUsername || "Stranger"}
                </span>
              </div>

              {vm.isConnected && !vm.isSearchingNext && (
                <button
                  type="button"
                  onClick={() => vm.setIsFriendAdded(!vm.isFriendAdded)}
                  className={`absolute bottom-2.5 left-2.5 hidden items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-md transition lg:flex ${
                    vm.isFriendAdded
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                      : "border border-white/15 bg-slate-900/70 text-white hover:bg-slate-900/90"
                  }`}
                >
                  {vm.isFriendAdded ? (
                    <>
                      <Check className="h-3 w-3" />
                      Added
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-3 w-3" />
                      Add Friend
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* ACTION CONTROL BUTTONS */}
          <div className="grid shrink-0 grid-cols-4 gap-1.5 lg:gap-2">
            {/* GENDER FILTER */}
            <button
              type="button"
              onClick={vm.handleOpenGenderFilter}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-blue-200 bg-blue-50/90 p-2 text-blue-700 shadow-xs transition-all hover:bg-blue-100 lg:p-2.5"
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <UserCheck className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 text-left">
                  <p className="truncate text-[10px] font-bold lg:text-xs">
                    Gender
                  </p>

                  <p className="truncate text-[8px] text-blue-500">
                    {vm.partnerGenderPreference === "female"
                      ? "Female"
                      : vm.partnerGenderPreference === "male"
                        ? "Male"
                        : "All Gender"}
                  </p>
                </div>
              </div>
            </button>

            {/* FILTER SETTINGS */}
            <button
              type="button"
              onClick={vm.handleOpenGenderFilter}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-2 text-slate-900 shadow-xs transition-all hover:bg-slate-50 lg:p-2.5"
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                  <Sliders className="h-3.5 w-3.5" />
                </div>

                <div className="min-w-0 text-left">
                  <p className="truncate text-[10px] font-bold lg:text-xs">
                    Filter
                  </p>

                  <p className="truncate text-[8px] text-slate-500">
                    {vm.isPremium ? "Premium" : "Upgrade"}
                  </p>
                </div>
              </div>
            </button>

            {/* STOP */}
            <button
              type="button"
              onClick={vm.handleStopCall}
              title="Stop Call"
              style={{ backgroundColor: "#FFBD31" }}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-300 p-2 font-bold text-slate-900 shadow-xs transition-all hover:opacity-90 lg:p-2.5"
            >
              <Square className="h-3.5 w-3.5 fill-white text-white" />

              <span className="text-[11px] font-bold text-white lg:text-xs">
                Stop
              </span>
            </button>

            {/* NEXT / START */}
            <button
              type="button"
              onClick={vm.handleNextStranger}
              disabled={vm.isSearchingNext}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1455e8] p-2 font-bold text-white shadow-md transition-all hover:bg-blue-700 disabled:opacity-50 lg:p-2.5"
            >
              {vm.isSearchingNext ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-white text-white" />
              )}

              <div className="min-w-0 text-left">
                <p className="truncate text-[10px] font-bold leading-tight lg:text-xs">
                  {vm.isSearchingNext
                    ? "Finding..."
                    : vm.isConnected
                      ? "Next"
                      : "Start"}
                </p>

                <p className="truncate text-[8px] text-blue-100">
                  {vm.isSearchingNext
                    ? "Please wait"
                    : vm.isConnected
                      ? "Find another"
                      : "Find Partner"}
                </p>
              </div>
            </button>
          </div>

          {/* BANNER */}
          <div className="relative flex h-[50px] w-full shrink-0 items-center justify-between overflow-hidden rounded-xl bg-[#090314] px-3 shadow-sm sm:h-[58px] lg:h-[65px]">
            <div className="pointer-events-none absolute inset-0 z-0 opacity-80">
              <Image
                src="/logo-chat-boat.png"
                alt="Banner Background"
                fill
                className="object-cover object-right"
                priority
              />
            </div>

            <div className="relative z-10 flex items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-pink-600 text-xs font-black text-white shadow-md">
                18+
              </div>

              <div className="flex flex-col justify-center">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-pink-300">
                  EXCLUSIVE CONTENT
                </span>

                <span className="text-xs font-black leading-tight tracking-wide text-pink-500">
                  TRY NOW!
                </span>
              </div>
            </div>

            <div className="relative z-10">
              <button
                type="button"
                onClick={() =>
                  vm.showToast("Exclusive features are Coming Soon!")
                }
                className="cursor-pointer rounded-lg bg-pink-600 px-3 py-1 text-[10px] font-bold text-white shadow-md transition hover:bg-pink-700"
              >
                JOIN NOW
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT SECTION - CHAT BOX */}
        <div
          className={`
            z-30 flex flex-col bg-white shadow-2xl transition-all duration-300
            lg:relative lg:w-72 lg:rounded-xl lg:border lg:border-slate-200/80
            ${
              vm.isChatVisible
                ? "fixed inset-x-0 bottom-0 flex h-[45vh] rounded-t-2xl border-t border-slate-200 lg:h-auto"
                : "hidden"
            }
          `}
        >
          {/* CHAT HEADER */}
          <div className="flex shrink-0 items-center justify-between border-b border-slate-100 p-2.5">
            <h2 className="flex items-center gap-1 text-xs font-bold text-slate-900">
              <MessageCircle className="h-3.5 w-3.5 text-[#1455e8]" />
              Chat
            </h2>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Online
              </div>

              <button
                type="button"
                onClick={vm.handleCloseChat}
                className="p-1 text-slate-400 transition hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* CHAT SAFETY MESSAGE */}
          <div className="mx-2 mt-1.5 flex shrink-0 gap-1.5 rounded-lg border border-blue-100 bg-blue-50/70 p-1.5 text-[10px] text-blue-900">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1455e8]" />

            <p className="font-medium leading-tight">
              Be kind. Inappropriate behavior leads to a ban.
            </p>
          </div>

          {/* MESSAGES */}
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2.5">
            {vm.messages.map((msg) => {
              const isMe = msg.sender === vm.socketId;

              return (
                <div
                  key={msg.id}
                  className={`group relative flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  }`}
                >
                  {msg.replyTo && (
                    <div className="mb-1 max-w-[85%] truncate rounded-lg border-l-2 border-[#1455e8] bg-slate-100 px-2 py-1 text-[9px] text-slate-600">
                      <span className="font-semibold">
                        {msg.replyTo.sender === vm.socketId
                          ? "You"
                          : "Partner"}
                        :
                      </span>{" "}
                      {msg.replyTo.message}
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    {isMe && (
                      <button
                        type="button"
                        onClick={() => vm.handleDeleteMessage(msg.id)}
                        className="p-0.5 text-slate-300 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </button>
                    )}

                    <div
                      className={`max-w-[85%] rounded-xl px-3 py-1.5 text-xs font-medium shadow-xs ${
                        isMe
                          ? "rounded-br-none bg-[#1455e8] text-white"
                          : "rounded-bl-none border border-slate-200/60 bg-slate-100 text-slate-800"
                      }`}
                    >
                      {msg.message}
                    </div>

                    {!isMe && (
                      <div className="flex items-center opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() =>
                            vm.handleSetReply({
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
                          type="button"
                          onClick={() =>
                            vm.handleCopyMessage(msg.message, msg.id)
                          }
                          className="p-0.5 text-slate-400 hover:text-slate-700"
                        >
                          {vm.copiedMsgId === msg.id ? (
                            <Check className="h-2.5 w-2.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-2.5 w-2.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <span className="mt-0.5 px-1 text-[8px] font-medium text-slate-400">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              );
            })}

            <div ref={vm.messagesEndRef} />
          </div>

          {/* REPLY PREVIEW */}
          {vm.replyingTo && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-blue-50 px-3 py-1.5">
              <div className="min-w-0 text-[10px] text-slate-600">
                <span className="font-bold text-[#1455e8]">
                  Replying to{" "}
                  {vm.replyingTo.sender === vm.socketId
                    ? "You"
                    : "Partner"}
                </span>

                <p className="truncate">{vm.replyingTo.message}</p>
              </div>

              <button
                type="button"
                onClick={() => vm.setReplyingTo(null)}
                className="ml-2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* MESSAGE INPUT */}
          <form
            onSubmit={vm.handleSendMessage}
            className="flex shrink-0 flex-nowrap items-center gap-1.5 border-t border-slate-100 bg-white p-2"
          >
            <button
              type="button"
              onClick={() =>
                vm.setShowEmojiPicker((previous) => !previous)
              }
              className="shrink-0 p-1 text-slate-400 transition hover:text-[#1455e8]"
            >
              <Smile className="h-4 w-4" />
            </button>

            <input
              type="text"
              placeholder="Type a message..."
              value={vm.inputMessage}
              onChange={(event) =>
                vm.setInputMessage(event.target.value)
              }
              className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-800 transition focus:border-[#1455e8] focus:outline-none"
            />

            <button
              type="submit"
              disabled={!vm.inputMessage.trim()}
              aria-label="Send message"
              className="flex h-7 w-7 min-w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#1455e8] text-white transition hover:bg-blue-700 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* GENDER FILTER / PREMIUM MODAL */}
      {vm.premiumPrompt && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <button
              type="button"
              onClick={() => vm.setPremiumPrompt(null)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            {/* GUEST LOGIN PROMPT */}
            {vm.premiumPrompt === "login" && (
              <>
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <LogIn className="h-7 w-7" />
                </div>

                <h2 className="text-center text-lg font-extrabold text-slate-900">
                  Login Required
                </h2>

                <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                  Please login to access gender filter and premium
                  features. You can continue normal video chatting
                  as a guest.
                </p>

                <Link
                  href="/login"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1455e8] py-3 text-sm font-bold text-white hover:bg-blue-700"
                >
                  <LogIn className="h-4 w-4" />
                  Login Now
                </Link>
              </>
            )}

            {/* FREE USER UPGRADE PROMPT */}
            {vm.premiumPrompt === "upgrade" && (
              <>
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                  <Crown className="h-7 w-7" />
                </div>

                <h2 className="text-center text-lg font-extrabold text-slate-900">
                  Premium Feature
                </h2>

                <p className="mt-2 text-center text-sm leading-6 text-slate-500">
                  Gender selection is available with an active
                  premium subscription. Upgrade your plan to choose
                  Female, Male or All Gender.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    vm.setPremiumPrompt(null);
                    vm.handleOpenSubscription();
                  }}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-bold text-white hover:opacity-90"
                >
                  <Crown className="h-4 w-4" />
                  View PLUS Plans
                </button>
              </>
            )}

            {/* PREMIUM GENDER SELECTION */}
            {vm.premiumPrompt === "filter" && (
              <>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Sliders className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Gender Preference
                    </h2>

                    <p className="text-xs text-slate-500">
                      Choose who you want to meet
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {genderOptions.map((option) => {
                    const selected =
                      vm.partnerGenderPreference === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          vm.handleSelectGenderPreference(option.value)
                        }
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                          selected
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {option.label}
                          </p>

                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {option.description}
                          </p>
                        </div>

                        {selected && (
                          <CheckCircle2 className="h-5 w-5 text-blue-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-3 text-[10px] leading-4 text-slate-400">
                  Your preference will apply when searching for your
                  next partner.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* PLUS SUBSCRIPTION MODAL */}
      {vm.isSubscriptionOpen && (
        <VideoSubscriptionModal
          onClose={() => vm.setIsSubscriptionOpen(false)}
        />
      )}

      {/* FLOATING CHAT ICON */}
      {!vm.isChatVisible && (
        <button
          type="button"
          onClick={vm.handleOpenChat}
          className="fixed bottom-10 right-3 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#1455e8] text-white shadow-xl transition-all hover:scale-105 active:scale-95"
        >
          <MessageCircle className="h-5 w-5" />

          {vm.unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white shadow-md ring-2 ring-white">
              {vm.unreadCount > 99 ? "99+" : vm.unreadCount}
            </span>
          )}
        </button>
      )}

      {/* FOOTER */}
      <footer className="z-20 flex h-6 w-full shrink-0 items-center justify-between border-t border-slate-200 bg-white px-3 text-[9px] text-slate-400">
        <p>© 2026 VChatz. All rights reserved.</p>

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
