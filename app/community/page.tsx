
"use client";

import Link from "next/link";
import {
  Users,
  Heart,
  ShieldCheck,
  MessageCircle,
  Handshake,
  UserCheck,
  Lock,
  Ban,
  Flag,
  Sparkles,
  Video,
  Globe,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const communityValues = [
  {
    icon: Heart,
    title: "Be Respectful",
    description:
      "Treat everyone with kindness. Respect different opinions, backgrounds, and personal boundaries.",
  },
  {
    icon: ShieldCheck,
    title: "Stay Safe",
    description:
      "Protect your personal information and never share sensitive details with strangers.",
  },
  {
    icon: MessageCircle,
    title: "Communicate Kindly",
    description:
      "Keep conversations friendly, positive, and appropriate for everyone.",
  },
  {
    icon: Handshake,
    title: "Build Connections",
    description:
      "Make meaningful connections by being genuine, friendly, and open-minded.",
  },
];

const guidelines = [
  "Respect every user's identity, privacy, and personal boundaries.",
  "Do not engage in harassment, bullying, hate speech, or threats.",
  "Never share another person's private information without permission.",
  "Do not send inappropriate, abusive, or offensive messages.",
  "Avoid spam, scams, misleading links, and fraudulent activities.",
  "Respect users who choose to end a conversation.",
  "Do not record, screenshot, or distribute another person's content without consent.",
  "Report suspicious or abusive behaviour whenever you encounter it.",
];

export default function CommunityPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-950 to-indigo-950" />

        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-purple-600/20 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-6 py-24 text-center sm:py-28">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/15">
            <Users className="h-8 w-8 text-blue-400" />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300">
            <Sparkles className="h-4 w-4" />
            VChatz Community
          </span>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Meet People.
            <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Respect Everyone.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            VChatz brings people together through random video and text chats.
            Help us create a friendly, respectful, and safer community for
            everyone.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
            >
              Start Connecting
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/safety"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-7 py-3.5 font-semibold transition hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4" />
              Safety Center
            </Link>
          </div>
        </div>
      </section>

      {/* Community Introduction */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              Our Community
            </span>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Every Conversation Starts With Respect
            </h2>

            <p className="mt-6 leading-8 text-slate-400">
              Our community is built around meeting new people and discovering
              different perspectives. Whether you use video chat or text chat,
              every interaction should be comfortable and respectful.
            </p>

            <p className="mt-4 leading-8 text-slate-400">
              We encourage everyone to participate responsibly, respect
              boundaries, and contribute to a positive experience for all
              members.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
              <Video className="mb-5 h-8 w-8 text-blue-400" />
              <h3 className="font-bold">Video Chat</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Connect face-to-face with new people.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
              <MessageCircle className="mb-5 h-8 w-8 text-purple-400" />
              <h3 className="font-bold">Text Chat</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Start conversations through messages.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
              <Globe className="mb-5 h-8 w-8 text-cyan-400" />
              <h3 className="font-bold">Global Connections</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Meet people with different perspectives.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-6">
              <Lock className="mb-5 h-8 w-8 text-green-400" />
              <h3 className="font-bold">Privacy Matters</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Be thoughtful about your personal information.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community Values */}
      <section className="border-y border-white/10 bg-slate-900/60">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
              What We Believe
            </span>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Our Community Values
            </h2>

            <p className="mt-4 leading-7 text-slate-400">
              A positive community starts with the choices we make in every
              conversation.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {communityValues.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-slate-950 p-7 transition hover:-translate-y-1 hover:border-blue-500/40"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
                    <Icon className="h-6 w-6 text-blue-400" />
                  </div>

                  <h3 className="text-lg font-bold">{item.title}</h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Guidelines */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
            Community Standards
          </span>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Community Guidelines
          </h2>

          <p className="mt-4 text-slate-400">
            Follow these guidelines to help keep VChatz welcoming for everyone.
          </p>
        </div>

        <div className="mt-12 space-y-4">
          {guidelines.map((guideline, index) => (
            <div
              key={guideline}
              className="flex items-start gap-4 rounded-xl border border-white/10 bg-slate-900/70 p-5"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-sm font-bold text-blue-400">
                {index + 1}
              </div>

              <p className="pt-1 leading-7 text-slate-300">{guideline}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reporting */}
      <section className="border-y border-white/10 bg-slate-900/60">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2">
          <div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-red-400">
              Take Action
            </span>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              See Something Wrong?
            </h2>

            <p className="mt-5 leading-8 text-slate-400">
              If someone makes you uncomfortable, you can end the conversation.
              Use the reporting or blocking features when available, and avoid
              sharing personal information with suspicious users.
            </p>

            <Link
              href="/safety"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-red-500/10 px-6 py-3 font-semibold text-red-300 transition hover:bg-red-500/20"
            >
              <Flag className="h-4 w-4" />
              Read Safety Guidelines
            </Link>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4 rounded-2xl border border-white/10 bg-slate-950 p-6">
              <Ban className="h-7 w-7 shrink-0 text-red-400" />
              <div>
                <h3 className="font-bold">End Uncomfortable Chats</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  You are never required to continue a conversation.
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-2xl border border-white/10 bg-slate-950 p-6">
              <Flag className="h-7 w-7 shrink-0 text-orange-400" />
              <div>
                <h3 className="font-bold">Report Misconduct</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Use available reporting options to flag inappropriate
                  behaviour.
                </p>
              </div>
            </div>

            <div className="flex gap-4 rounded-2xl border border-white/10 bg-slate-950 p-6">
              <UserCheck className="h-7 w-7 shrink-0 text-green-400" />
              <div>
                <h3 className="font-bold">Respect Boundaries</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Respect another person's decision to stop chatting.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Checklist */}
      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-950 to-indigo-950 p-8 sm:p-12">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-blue-400" />
            <h2 className="text-2xl font-bold">Before You Start Chatting</h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              "Be friendly and respectful.",
              "Keep personal information private.",
              "Respect other people's boundaries.",
              "End conversations whenever necessary.",
              "Avoid inappropriate content.",
              "Report suspicious behaviour.",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-400" />
                <span className="text-sm text-slate-200">{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
            >
              Join the Community
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <Sparkles className="mx-auto h-9 w-9 text-blue-400" />

          <h2 className="mt-5 text-3xl font-bold sm:text-4xl">
            Let's Make Every Connection Better
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-400">
            Be yourself, respect others, and help make VChatz a positive place
            to meet new people.
          </p>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-4 font-semibold transition hover:bg-blue-500"
          >
            Get Started
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
