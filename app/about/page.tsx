
"use client";

import Link from "next/link";
import {
  MessageCircle,
  Video,
  Globe2,
  ShieldCheck,
  Heart,
  Users,
  Zap,
  ArrowRight,
  Sparkles,
  UserCheck,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const features = [
  {
    icon: Video,
    title: "Random Video Chat",
    description:
      "Connect face-to-face with new people and enjoy real-time video conversations.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: MessageCircle,
    title: "Instant Text Chat",
    description:
      "Start conversations instantly through simple and convenient text messaging.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Globe2,
    title: "Worldwide Connections",
    description:
      "Meet people from different places, discover new perspectives and make connections.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: ShieldCheck,
    title: "Privacy & Safety",
    description:
      "We aim to create a respectful environment with features designed to support safer interactions.",
    color: "bg-orange-50 text-orange-600",
  },
];

const values = [
  {
    icon: Heart,
    title: "Meaningful Connections",
    description:
      "We believe every conversation is an opportunity to meet someone new.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "We want everyone to feel welcome and respected while using VChatz.",
  },
  {
    icon: Zap,
    title: "Simple Experience",
    description:
      "Our goal is to make meeting new people easy, quick and enjoyable.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#eef3f9] text-slate-900">
      <Header />

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1f4d] via-[#123b86] to-[#2563eb] px-4 py-20 text-white sm:px-6 sm:py-28">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

          <div className="relative mx-auto max-w-5xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-blue-100 backdrop-blur">
              <Sparkles className="h-4 w-4" />
              GET TO KNOW VCHATZ
            </span>

            <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Bringing People
              <span className="block text-blue-200">
                Closer Together
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">
              VChatz is a place to discover new people, start conversations
              and build connections through random video and text chat.
              Wherever you are, a new conversation is just a click away.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-extrabold text-blue-700 shadow-lg transition hover:bg-blue-50"
              >
                Start Chatting
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>

        {/* ABOUT INTRO */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                About Our Platform
              </span>

              <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl">
                A Simple Way to
                <span className="block text-blue-600">
                  Meet New People
                </span>
              </h2>

              <p className="mt-6 text-sm leading-7 text-slate-600 sm:text-base">
                In a connected world, meeting new people should be simple.
                VChatz is designed to help people start spontaneous
                conversations without complicated steps.
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                Whether you prefer video conversations or text messaging,
                our platform gives you a convenient way to discover new
                people and share conversations online.
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                Our focus is on creating an accessible, easy-to-use
                experience where users can connect, communicate and enjoy
                meeting people from around the world.
              </p>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 rounded-[32px] bg-blue-100/70 blur-xl" />

              <div className="relative overflow-hidden rounded-[28px] border border-white bg-white p-7 shadow-xl sm:p-10">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                  <Globe2 className="h-8 w-8" />
                </div>

                <h3 className="mt-7 text-2xl font-black text-slate-900">
                  One Platform.
                  <span className="block text-blue-600">
                    Endless Conversations.
                  </span>
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-500">
                  Discover conversations, share experiences and connect
                  with people beyond your everyday circle.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-blue-50 p-4">
                    <Video className="h-6 w-6 text-blue-600" />
                    <p className="mt-3 text-sm font-extrabold text-slate-900">
                      Video Chat
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Face-to-face connections
                    </p>
                  </div>

                  <div className="rounded-2xl bg-purple-50 p-4">
                    <MessageCircle className="h-6 w-6 text-purple-600" />
                    <p className="mt-3 text-sm font-extrabold text-slate-900">
                      Text Chat
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Instant conversations
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                What We Offer
              </span>

              <h2 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">
                Everything You Need to Connect
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
                Explore the ways VChatz helps you discover and enjoy
                conversations online.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-100 bg-[#f8faff] p-6 transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-xl"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    <h3 className="mt-5 text-base font-extrabold text-slate-900">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR VALUES */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                What Matters to Us
              </span>

              <h2 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">
                Our Values
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
                The principles that guide the VChatz experience.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {values.map((value) => {
                const Icon = value.icon;

                return (
                  <div
                    key={value.title}
                    className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon className="h-6 w-6" />
                    </div>

                    <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                      {value.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {value.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SAFETY SECTION */}
        <section className="bg-[#0b1f4d] px-4 py-16 text-white sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
            <div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-blue-200">
                <ShieldCheck className="h-7 w-7" />
              </div>

              <h2 className="mt-6 text-3xl font-black leading-tight sm:text-4xl">
                Respect, Privacy
                <span className="block text-blue-300">
                  and Safer Connections
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-blue-100 sm:text-base">
                A positive community starts with mutual respect. We
                encourage users to communicate responsibly, respect
                boundaries and avoid sharing sensitive personal
                information with strangers.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-7 sm:p-9">
              <div className="flex items-start gap-4">
                <UserCheck className="mt-1 h-6 w-6 shrink-0 text-blue-300" />

                <div>
                  <h3 className="font-extrabold">
                    Be Respectful
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    Treat every person with kindness and respect.
                  </p>
                </div>
              </div>

              <div className="my-6 border-t border-white/10" />

              <div className="flex items-start gap-4">
                <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-blue-300" />

                <div>
                  <h3 className="font-extrabold">
                    Protect Your Privacy
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    Avoid sharing passwords, financial information or
                    sensitive personal details.
                  </p>
                </div>
              </div>

              <div className="my-6 border-t border-white/10" />

              <div className="flex items-start gap-4">
                <Heart className="mt-1 h-6 w-6 shrink-0 text-blue-300" />

                <div>
                  <h3 className="font-extrabold">
                    Keep It Friendly
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-blue-100">
                    Help make conversations welcoming and enjoyable
                    for everyone.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl rounded-[28px] bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-12 text-center text-white shadow-xl shadow-blue-600/15 sm:px-12 sm:py-16">
            <Sparkles className="mx-auto h-9 w-9 text-blue-100" />

            <h2 className="mt-5 text-3xl font-black sm:text-4xl">
              Ready to Meet Someone New?
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Start a conversation, discover new people and experience
              random video and text chat with VChatz.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-extrabold text-blue-700 transition hover:bg-blue-50"
            >
              Start Connecting
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
