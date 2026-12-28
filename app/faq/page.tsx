
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Search,
  MessageCircle,
  Video,
  CreditCard,
  ShieldCheck,
  User,
  Crown,
  HelpCircle,
  ArrowRight,
  Mail,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const faqCategories = [
  {
    title: "Getting Started",
    icon: User,
    questions: [
      {
        question: "What is VChatz?",
        answer:
          "VChatz is an online platform that helps people meet and connect with new people through random video chat and text chat.",
      },
      {
        question: "Do I need an account to use VChatz?",
        answer:
          "You can use supported basic chat features as a guest. However, premium features and account-specific services require you to log in.",
      },
      {
        question: "How do I create an account?",
        answer:
          "Open the Register page, enter the requested details, and complete the registration process. You can then log in to your account.",
      },
      {
        question: "Is VChatz free to use?",
        answer:
          "Basic chat features may be available without payment. Additional premium features require an eligible active subscription.",
      },
    ],
  },
  {
    title: "Video & Text Chat",
    icon: Video,
    questions: [
      {
        question: "How does random video chat work?",
        answer:
          "Choose your chat preferences and start chatting. VChatz will attempt to connect you with another available user. Camera and microphone permissions are required for video chat.",
      },
      {
        question: "Can I use text chat instead of video?",
        answer:
          "Yes. You can choose text chat to communicate through messages without turning on your camera.",
      },
      {
        question: "How do I find another person?",
        answer:
          "Use the Next Stranger option when available to leave your current conversation and request another matching user.",
      },
      {
        question: "Why is my camera or microphone not working?",
        answer:
          "Check your browser permissions, ensure your camera and microphone are connected, and close other applications that may be using them. Refresh the page if necessary.",
      },
      {
        question: "Can I stop a conversation?",
        answer:
          "Yes. You can end a conversation whenever you want. You are never required to continue chatting with someone.",
      },
    ],
  },
  {
    title: "Premium & Gender Filter",
    icon: Crown,
    questions: [
      {
        question: "What is VChatz Premium?",
        answer:
          "VChatz Premium provides access to eligible subscription features. The features available depend on the active plan displayed on the Premium Plans page.",
      },
      {
        question: "Can I choose Male or Female matching?",
        answer:
          "Gender-based matching preferences are available to eligible active premium subscribers. Free and guest users use the standard All matching option.",
      },
      {
        question: "Can I choose All?",
        answer:
          "Yes. All allows matching without restricting the partner's gender, subject to availability and matching rules.",
      },
      {
        question: "Why is the gender filter locked?",
        answer:
          "The gender filter is a premium feature. Log in to your account and check the available subscription plans to access it.",
      },
      {
        question: "Where can I see my subscription?",
        answer:
          "Log in and visit your Dashboard to view your current plan and subscription information.",
      },
    ],
  },
  {
    title: "Payments & Subscription",
    icon: CreditCard,
    questions: [
      {
        question: "How can I purchase a premium plan?",
        answer:
          "Visit the Premium Plans page, select an available plan, and follow the checkout instructions.",
      },
      {
        question: "Which payment methods are supported?",
        answer:
          "Available payment methods are displayed during checkout. Supported methods depend on the payment gateway configured for your account.",
      },
      {
        question: "What happens after successful payment?",
        answer:
          "After payment verification and subscription activation, eligible premium features become available to your account.",
      },
      {
        question: "My payment was deducted but premium is not active. What should I do?",
        answer:
          "Check your payment and subscription status in your account. If the issue continues, contact support with your transaction details. Never share your password or payment PIN.",
      },
      {
        question: "Can I get a refund?",
        answer:
          "Refund eligibility depends on the applicable refund policy and the circumstances of your transaction. Contact support for assistance.",
      },
    ],
  },
  {
    title: "Privacy & Safety",
    icon: ShieldCheck,
    questions: [
      {
        question: "Is my personal information safe?",
        answer:
          "Protect your privacy by avoiding the sharing of sensitive information such as your home address, phone number, passwords, or financial details with strangers.",
      },
      {
        question: "Can I share my social media accounts?",
        answer:
          "Be cautious when sharing external contact details or social media profiles. Only share information when you are comfortable doing so.",
      },
      {
        question: "What should I do if someone behaves inappropriately?",
        answer:
          "End the conversation immediately. Use reporting or blocking options when available and review the VChatz Safety page.",
      },
      {
        question: "Can I record another user's video chat?",
        answer:
          "Do not record, screenshot, or distribute another person's private content without their knowledge and consent. Follow applicable laws and privacy requirements.",
      },
      {
        question: "Where can I read the safety rules?",
        answer:
          "Visit the Safety page and Community page to understand our safety recommendations and community guidelines.",
      },
    ],
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const categories = ["All", ...faqCategories.map((category) => category.title)];

  const filteredCategories = faqCategories
    .filter(
      (category) =>
        activeCategory === "All" || category.title === activeCategory
    )
    .map((category) => ({
      ...category,
      questions: category.questions.filter((item) => {
        const term = search.toLowerCase().trim();

        return (
          !term ||
          item.question.toLowerCase().includes(term) ||
          item.answer.toLowerCase().includes(term)
        );
      }),
    }))
    .filter((category) => category.questions.length > 0);

  const totalQuestions = faqCategories.reduce(
    (total, category) => total + category.questions.length,
    0
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-slate-950 to-indigo-950" />
        <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-purple-600/20 blur-[100px]" />

        <div className="relative mx-auto max-w-5xl px-6 py-24 text-center sm:py-28">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/15">
            <HelpCircle className="h-8 w-8 text-blue-400" />
          </div>

          <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-300">
            Help Center
          </span>

          <h1 className="mt-7 text-4xl font-extrabold sm:text-5xl lg:text-6xl">
            Frequently Asked
            <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Questions
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl leading-8 text-slate-300">
            Find answers to common questions about VChatz, video calling,
            subscriptions, payments, and account safety.
          </p>

          <div className="mx-auto mt-9 flex max-w-xl items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-5 py-4">
            <Search className="h-5 w-5 shrink-0 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setOpenQuestion(null);
              }}
              placeholder="Search your question..."
              className="w-full bg-transparent text-white outline-none placeholder:text-slate-400"
            />
          </div>

          <p className="mt-4 text-sm text-slate-400">
            Browse {totalQuestions} frequently asked questions
          </p>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          {/* Categories */}
          <aside>
            <h2 className="mb-5 text-lg font-bold">Categories</h2>

            <div className="flex flex-wrap gap-2 lg:flex-col">
              {categories.map((category) => {
                const selected = activeCategory === category;

                return (
                  <button
                    key={category}
                    onClick={() => {
                      setActiveCategory(category);
                      setOpenQuestion(null);
                    }}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? "border-blue-500 bg-blue-600 text-white"
                        : "border-white/10 bg-slate-900 text-slate-400 hover:border-blue-500/40 hover:text-white"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Questions */}
          <div className="min-w-0">
            {filteredCategories.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-12 text-center">
                <Search className="mx-auto h-10 w-10 text-slate-500" />
                <h3 className="mt-4 text-xl font-bold">No results found</h3>
                <p className="mt-2 text-slate-400">
                  Try another keyword or select a different category.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 font-semibold hover:bg-blue-500"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              <div className="space-y-10">
                {filteredCategories.map((category) => {
                  const Icon = category.icon;

                  return (
                    <div key={category.title}>
                      <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10">
                          <Icon className="h-5 w-5 text-blue-400" />
                        </div>
                        <h2 className="text-xl font-bold">
                          {category.title}
                        </h2>
                      </div>

                      <div className="space-y-3">
                        {category.questions.map((item) => {
                          const id = `${category.title}-${item.question}`;
                          const isOpen = openQuestion === id;

                          return (
                            <div
                              key={item.question}
                              className={`overflow-hidden rounded-2xl border transition ${
                                isOpen
                                  ? "border-blue-500/40 bg-blue-950/30"
                                  : "border-white/10 bg-slate-900"
                              }`}
                            >
                              <button
                                onClick={() =>
                                  setOpenQuestion(isOpen ? null : id)
                                }
                                aria-expanded={isOpen}
                                className="flex w-full items-center justify-between gap-4 p-5 text-left"
                              >
                                <span className="font-semibold text-slate-100">
                                  {item.question}
                                </span>

                                <ChevronDown
                                  className={`h-5 w-5 shrink-0 text-blue-400 transition-transform ${
                                    isOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </button>

                              {isOpen && (
                                <div className="border-t border-white/10 px-5 pb-5 pt-4">
                                  <p className="leading-8 text-slate-400">
                                    {item.answer}
                                  </p>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Contact Support */}
      <section className="border-y border-white/10 bg-slate-900/60">
        <div className="mx-auto max-w-5xl px-6 py-20 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10">
            <MessageCircle className="h-7 w-7 text-blue-400" />
          </div>

          <h2 className="mt-6 text-3xl font-bold">
            Still Have Questions?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-400">
            If you cannot find the answer you need, get in touch with the
            VChatz support team.
          </p>

          <Link
            href="/contact"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
          >
            <Mail className="h-4 w-4" />
            Contact Support
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Premium CTA */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-4xl rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-950 to-indigo-950 p-8 text-center sm:p-12">
          <Crown className="mx-auto h-9 w-9 text-yellow-400" />

          <h2 className="mt-5 text-3xl font-bold">
            Ready for More Connections?
          </h2>

          <p className="mt-4 text-slate-300">
            Explore available VChatz plans and discover premium features.
          </p>

          <Link
            href="/premium"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold transition hover:bg-blue-500"
          >
            Explore Premium Plans
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
