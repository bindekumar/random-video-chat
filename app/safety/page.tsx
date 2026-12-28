
"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Eye,
  UserCheck,
  AlertTriangle,
  Heart,
  Ban,
  Video,
  MessageCircle,
  Flag,
  KeyRound,
  Globe2,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  PhoneOff,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const safetyFeatures = [
  {
    icon: Lock,
    title: "Protect Your Personal Information",
    description:
      "Never share your home address, phone number, passwords, bank details, financial information or other sensitive personal details with strangers.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Eye,
    title: "Be Careful on Camera",
    description:
      "Before starting a video conversation, check your surroundings. Avoid showing private documents, personal photographs or identifiable location details.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: UserCheck,
    title: "Respect Everyone",
    description:
      "Treat other users with kindness. Respect personal boundaries and immediately stop any conversation that makes someone uncomfortable.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: ShieldAlert,
    title: "Avoid Suspicious Links",
    description:
      "Do not open unknown links, download suspicious files or follow requests that appear fraudulent or unsafe.",
    color: "bg-orange-50 text-orange-600",
  },
];

const communityRules = [
  {
    title: "No Harassment or Bullying",
    description:
      "Threatening, intimidating, insulting or repeatedly disturbing other users is not acceptable.",
  },
  {
    title: "No Inappropriate Behaviour",
    description:
      "Do not use VChatz to display illegal, abusive, exploitative or otherwise prohibited content.",
  },
  {
    title: "No Fraud or Scams",
    description:
      "Do not impersonate others, request money deceptively, promote scams or attempt to steal personal information.",
  },
  {
    title: "Respect Privacy and Consent",
    description:
      "Do not record, screenshot, publish or distribute another person's private conversation or image without their permission.",
  },
  {
    title: "Use the Platform Responsibly",
    description:
      "Do not use VChatz for illegal activities, spam, malicious links or any activity that harms other users.",
  },
];

const quickTips = [
  "Keep your passwords and login credentials private.",
  "Never send money to someone you meet randomly online.",
  "Do not share your exact location with strangers.",
  "End a conversation whenever you feel uncomfortable.",
  "Be cautious when someone asks to move to another platform.",
  "Report suspicious or abusive behaviour whenever reporting tools are available.",
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-[#eef3f9] text-slate-900">
      <Header />

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0b1f4d] via-[#123b86] to-[#2563eb] px-4 py-20 text-white sm:px-6 sm:py-28">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

          <div className="relative mx-auto max-w-4xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-blue-100 backdrop-blur">
              <ShieldCheck className="h-9 w-9" />
            </div>

            <span className="mt-7 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-blue-100">
              YOUR SAFETY MATTERS
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Stay Safe.
              <span className="block text-blue-200">
                Connect Responsibly.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base sm:leading-8">
              Your online safety is important. Learn how to protect your
              privacy, communicate respectfully and enjoy a safer
              experience while connecting with people on VChatz.
            </p>

            <Link
              href="/"
              className="mt-9 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-extrabold text-blue-700 shadow-lg transition hover:bg-blue-50"
            >
              Start Chatting Safely
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* IMPORTANT NOTICE */}
        <section className="px-4 pt-10 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />

            <div>
              <h2 className="font-extrabold text-amber-900">
                Important Safety Reminder
              </h2>
              <p className="mt-2 text-sm leading-6 text-amber-800">
                VChatz connects you with people you may not know.
                Never assume that another person's identity or
                intentions have been verified. Use your judgment
                and do not share sensitive information.
              </p>
            </div>
          </div>
        </section>

        {/* SAFETY FEATURES */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                Protect Yourself
              </span>

              <h2 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">
                Essential Online Safety Tips
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
                A few simple precautions can help you have a safer
                and more comfortable online experience.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {safetyFeatures.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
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

        {/* COMMUNITY GUIDELINES */}
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                Community Standards
              </span>

              <h2 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">
                Our Community Guidelines
              </h2>

              <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
                Everyone deserves a respectful and welcoming
                environment. Please follow these guidelines while
                using VChatz.
              </p>
            </div>

            <div className="mx-auto mt-12 max-w-4xl space-y-4">
              {communityRules.map((rule, index) => (
                <div
                  key={rule.title}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-[#f8faff] p-5 sm:p-6"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div>
                    <h3 className="font-extrabold text-slate-900">
                      {rule.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {rule.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* VIDEO AND TEXT SAFETY */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                Chat Responsibly
              </span>

              <h2 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">
                Safety During Conversations
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-blue-100 bg-white p-7 shadow-sm sm:p-9">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Video className="h-7 w-7" />
                </div>

                <h3 className="mt-6 text-xl font-black text-slate-900">
                  Video Chat Safety
                </h3>

                <ul className="mt-5 space-y-3">
                  {[
                    "Check your camera before starting a call.",
                    "Keep personal documents and private surroundings out of view.",
                    "Do not tolerate unwanted or inappropriate behaviour.",
                    "End the video call if you feel unsafe.",
                  ].map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-purple-100 bg-white p-7 shadow-sm sm:p-9">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                  <MessageCircle className="h-7 w-7" />
                </div>

                <h3 className="mt-6 text-xl font-black text-slate-900">
                  Text Chat Safety
                </h3>

                <ul className="mt-5 space-y-3">
                  {[
                    "Avoid sharing personal or financial information.",
                    "Do not click suspicious links sent by strangers.",
                    "Never share verification codes or passwords.",
                    "Stop replying to threatening or abusive messages.",
                  ].map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-3 text-sm leading-6 text-slate-600"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* QUICK SAFETY CHECKLIST */}
        <section className="bg-[#0b1f4d] px-4 py-16 text-white sm:px-6 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-300">
                Before You Connect
              </span>

              <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
                Your Quick Safety Checklist
              </h2>

              <p className="mt-5 text-sm leading-7 text-blue-100 sm:text-base">
                Take a moment to review these simple precautions
                before starting a conversation with someone new.
              </p>

              <div className="mt-8 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5">
                <ShieldCheck className="h-9 w-9 shrink-0 text-blue-300" />
                <p className="text-sm font-semibold leading-6 text-blue-100">
                  Your safety begins with the choices you make
                  during every online interaction.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8">
              <div className="space-y-5">
                {quickTips.map((tip) => (
                  <div
                    key={tip}
                    className="flex items-start gap-3"
                  >
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />

                    <p className="text-sm leading-6 text-blue-50">
                      {tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BLOCK AND REPORT */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <div className="rounded-[28px] border border-rose-100 bg-white p-7 shadow-sm sm:p-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <Flag className="h-7 w-7" />
                </div>

                <div>
                  <h2 className="text-2xl font-black text-slate-900">
                    Encountered Something Uncomfortable?
                  </h2>

                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    If another user makes you feel unsafe, end the
                    conversation. Use the reporting or blocking
                    features if they are available in the application.
                    Do not continue interacting with someone who
                    threatens, harasses or pressures you.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <div className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                      <PhoneOff className="h-4 w-4" />
                      End the Conversation
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-3 text-xs font-bold text-slate-700">
                      <Ban className="h-4 w-4" />
                      Avoid Further Contact
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="mx-auto max-w-5xl rounded-[28px] bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-12 text-center text-white shadow-xl shadow-blue-600/15 sm:px-12 sm:py-16">
            <Globe2 className="mx-auto h-9 w-9 text-blue-100" />

            <h2 className="mt-5 text-3xl font-black sm:text-4xl">
              Connect. Respect. Stay Safe.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Help us build a friendly community by following
              responsible online communication practices.
            </p>

            <Link
              href="/"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-extrabold text-blue-700 transition hover:bg-blue-50"
            >
              Explore VChatz
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
