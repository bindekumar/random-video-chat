
"use client";

import { use } from "react";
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

import { useVideoCallViewModel } from "@/features/video-call/viewmodels/video-call.viewmodel";

interface Props {
  params: Promise<{
    roomId: string;
  }>;
}

export default function VideoCallPage({ params }: Props) {
  const { roomId } = use(params);
  const vm = useVideoCallViewModel(roomId);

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
          <button className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-500 to-[#1455e8] px-3.5 py-1 text-xs font-bold text-white shadow-sm transition-all hover:scale-105">
            <Star className="h-3 w-3 fill-white text-white" />
            <span>Free</span>
          </button>

          <button className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-pink-600 px-3.5 py-1 text-xs font-bold text-white shadow-sm transition-all hover:scale-105">
            <Crown className="h-3 w-3 fill-white text-white" />
            <span>Plus</span>
          </button>

          <div className="flex items-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1 text-xs font-bold text-amber-900 shadow-sm">
            <Coins className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" />
            <span>Coins</span>
            <span className="rounded-full bg-amber-200/70 px-1.5 py-0.5 text-xs font-extrabold text-slate-900">
              120
            </span>
            <button className="flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white transition hover:scale-110">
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
              <p className="text-[9px] font-semibold text-[#1455e8]">
                ID: VCH12345
              </p>
            </div>
          </div>
        </div>

        {/* MOBILE PROFILE TOGGLE */}
        <button
          onClick={() =>
            vm.setIsMobileMenuOpen((previous) => !previous)
          }
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-orange-50 text-[#1455e8] shadow-xs transition-all hover:shadow active:scale-95 lg:hidden"
        >
          {vm.isMobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <User className="h-4 w-4" />
          )}
        </button>
      </header>

      {/* MOBILE MENU DRAWER */}
      <div
        className={`absolute left-0 top-12 z-40 w-full border-b border-slate-200/80 bg-white/95 px-4 py-4 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out lg:hidden ${
          vm.isMobileMenuOpen
            ? "pointer-events-auto block translate-y-0 opacity-100"
            : "pointer-events-none hidden -translate-y-4 opacity-0"
        }`}
      >
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#1455e8] to-purple-600 text-white shadow-sm">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800">My Profile</p>
              <p className="text-[10px] font-semibold text-[#1455e8]">
                ID: VCH12345
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-2 text-xs font-bold text-amber-900 shadow-sm">
            <div className="flex items-center gap-2">
              <Coins className="h-3.5 w-3.5 shrink-0 fill-amber-500 text-amber-500" />
              <span>
                Coins:{" "}
                <strong className="ml-1 rounded-full bg-amber-200/70 px-1.5 text-slate-900">
                  120
                </strong>
              </span>
            </div>
            <button className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-sm transition hover:scale-105">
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
                  onClick={vm.handleToggleLocalVideo}
                  title={
                    vm.hideLocalVideo ? "Turn on Camera" : "Turn off Camera"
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
                  !vm.isConnected || vm.isSearchingNext ? "hidden" : "block"
                }`}
              />

              <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-md">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                Partner
              </div>

              {vm.isConnected && !vm.isSearchingNext && (
                <button
                  onClick={() => vm.setIsFriendAdded(!vm.isFriendAdded)}
                  className={`absolute bottom-2.5 left-2.5 hidden items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-md transition lg:flex ${
                    vm.isFriendAdded
                      ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                      : "border border-white/15 bg-slate-900/70 text-white hover:bg-slate-900/90"
                  }`}
                >
                  {vm.isFriendAdded ? (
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

          {/* ACTION CONTROL BUTTONS */}
          <div className="grid shrink-0 grid-cols-4 gap-1.5 lg:gap-2">
            <button
              onClick={() =>
                vm.showToast("Both gender filter feature is Coming Soon!")
              }
              className="flex cursor-pointer items-center justify-between rounded-xl border border-blue-200 bg-blue-50/90 p-2 text-blue-700 shadow-xs transition-all hover:bg-blue-100 lg:p-2.5"
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <UserCheck className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 text-left">
                  <p className="truncate text-[10px] font-bold lg:text-xs">
                    Both
                  </p>
                  <p className="truncate text-[8px] text-blue-500">
                    All Gender
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() =>
                vm.showToast("Settings filter feature is Coming Soon!")
              }
              className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white p-2 text-slate-900 shadow-xs transition-all hover:bg-slate-50 lg:p-2.5"
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                  <Sliders className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 text-left">
                  <p className="truncate text-[10px] font-bold lg:text-xs">
                    Settings
                  </p>
                  <p className="truncate text-[8px] text-slate-500">Filter</p>
                </div>
              </div>
            </button>

            <button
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

            <button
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
                onClick={vm.handleCloseChat}
                className="p-1 text-slate-400 transition hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mx-2 mt-1.5 flex shrink-0 gap-1.5 rounded-lg border border-blue-100 bg-blue-50/70 p-1.5 text-[10px] text-blue-900">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#1455e8]" />
            <p className="font-medium leading-tight">
              Be kind. Inappropriate behavior leads to a ban.
            </p>
          </div>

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
                        {msg.replyTo.sender === vm.socketId ? "You" : "Partner"}:
                      </span>{" "}
                      {msg.replyTo.message}
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    {isMe && (
                      <button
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
                  Replying to {vm.replyingTo.sender === vm.socketId ? "You" : "Partner"}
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
              onChange={(event) => vm.setInputMessage(event.target.value)}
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
