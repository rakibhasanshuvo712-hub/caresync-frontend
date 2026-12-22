"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Send,
  Sparkles,
  Stethoscope,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { AIChatMessage } from "@/types";
import { cn, formatCurrency } from "@/lib/utils";

const QUICK_PROMPTS = [
  "I have recurring migraines with sensitivity to light for the past week.",
  "Mild chest tightness and shortness of breath when walking uphill.",
  "My 4-year-old has had a low-grade fever and cough since yesterday.",
  "Dry itchy skin rash appearing around my elbows and wrists.",
];

const INITIAL_MESSAGE: AIChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hello! I'm the CareSync AI Health Assistant. Describe your symptoms or healthcare question, and I'll provide initial triage guidance, suggest the right medical department, and connect you with verified specialists on CareSync.",
  createdAt: new Date().toISOString(),
};

export default function AIAssistantPage() {
  const [messages, setMessages] = React.useState<AIChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await apiRequest<{
        reply: string;
        recommendedDepartment?: string;
        urgencyLevel?: "Routine" | "Prompt" | "Emergency";
        suggestedDoctors?: AIChatMessage["suggestedDoctors"];
      }>("/ai/chat", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          message: trimmed,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const assistantMsg: AIChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: res.reply,
        recommendedDepartment: res.recommendedDepartment,
        urgencyLevel: res.urgencyLevel,
        suggestedDoctors: res.suggestedDoctors,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "AI Assistant is temporarily unavailable."
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "I couldn't reach the CareSync AI triage service right now. Please try again shortly, or browse verified specialists directly from the Find Specialists page.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Guided Health Triage
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            CareSync AI Health Assistant
          </h1>
        </div>
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          <Stethoscope className="h-4 w-4 text-indigo-600" />
          Browse All Doctors
        </Link>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Medical Safety Disclaimer:</strong> AI recommendations provide
          initial informational guidance and department routing only. They do{" "}
          <strong>not</strong> replace professional medical advice, diagnosis, or
          treatment. For severe or life-threatening symptoms, call{" "}
          <strong>999 / 112</strong> immediately.
        </p>
      </div>

      <div className="surface-card mt-6 flex min-h-[520px] flex-col overflow-hidden rounded-3xl shadow-sm">
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex gap-3",
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  msg.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-gradient-to-br from-sky-500 to-indigo-600 text-white"
                )}
              >
                {msg.role === "user" ? (
                  <UserIcon className="h-4 w-4" />
                ) : (
                  <Bot className="h-4 w-4" />
                )}
              </span>

              <div
                className={cn(
                  "max-w-[82%] space-y-3 rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  msg.role === "user"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                )}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>

                {msg.recommendedDepartment && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300">
                      Recommended: {msg.recommendedDepartment}
                    </span>
                    {msg.urgencyLevel && (
                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-bold",
                          msg.urgencyLevel === "Emergency"
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                            : msg.urgencyLevel === "Prompt"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                        )}
                      >
                        Urgency: {msg.urgencyLevel}
                      </span>
                    )}
                    <Link
                      href={`/doctors?department=${encodeURIComponent(
                        msg.recommendedDepartment
                      )}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                    >
                      View {msg.recommendedDepartment} specialists
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}

                {msg.suggestedDoctors && msg.suggestedDoctors.length > 0 && (
                  <div className="grid gap-2 pt-2 sm:grid-cols-2">
                    {msg.suggestedDoctors.map((doc) => (
                      <Link
                        key={doc._id}
                        href={`/doctors/${doc._id}`}
                        className="rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900"
                      >
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {doc.name}
                        </p>
                        <p className="text-[11px] text-indigo-600 dark:text-indigo-400">
                          {doc.specialty}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {doc.clinicName} • {formatCurrency(doc.consultationFee)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div className="rounded-2xl bg-slate-100 px-4 py-3 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                Analyzing symptoms and matching CareSync departments...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mb-3 flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(prompt)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms (e.g., headache, fever, joint pain)..."
              className="h-12 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
