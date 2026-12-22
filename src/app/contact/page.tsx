"use client";

import * as React from "react";
import { Mail, MapPin, PhoneCall, Send, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { SUPPORT_HOTLINES } from "@/data/site-content";
import { apiRequest } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [subject, setSubject] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields before submitting your ticket.");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/support/tickets", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      toast.success("Support ticket submitted! Our care desk will respond shortly.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not submit your support ticket right now."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          24/7 Care Desk
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Contact & Emergency Support
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Reach out for appointment assistance, clinic onboarding, billing questions, or
          technical support.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
              <div>
                <h2 className="text-base font-bold text-rose-800 dark:text-rose-200">
                  Medical Emergency Helpline
                </h2>
                <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">
                  For severe chest pain, breathing difficulty, stroke symptoms, or trauma,
                  call <strong>999 / 112</strong> immediately instead of using this form.
                </p>
              </div>
            </div>
          </div>

          <div className="surface-card space-y-4 rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Support Hotlines
            </h2>
            {SUPPORT_HOTLINES.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800"
              >
                <div className="flex items-center gap-2.5">
                  {item.value.includes("@") ? (
                    <Mail className="h-4 w-4 text-teal-600" />
                  ) : (
                    <PhoneCall
                      className={
                        item.urgent ? "h-4 w-4 text-rose-600" : "h-4 w-4 text-teal-600"
                      }
                    />
                  )}
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    {item.label}
                  </span>
                </div>
                <span
                  className={
                    item.urgent
                      ? "text-xs font-bold text-rose-600 dark:text-rose-400"
                      : "text-xs font-semibold text-slate-900 dark:text-white"
                  }
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="surface-card overflow-hidden rounded-3xl">
            <div className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-teal-600" />
              CareSync Flagship Coordination Hub
            </div>
            <div className="h-56 w-full bg-slate-100 dark:bg-slate-800">
              <iframe
                title="CareSync Health Office Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.3900%2C23.7700%2C90.4250%2C23.8000&layer=mapnik"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="surface-card space-y-5 rounded-3xl p-8 shadow-sm"
          >
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Submit a Support Ticket
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Typical response time: under 2 business hours.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Rescheduling a Cardiology appointment"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Message
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your question or booking reference (avoid sharing sensitive passwords)..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60 sm:w-auto"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Submitting Ticket..." : "Send Support Ticket"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
