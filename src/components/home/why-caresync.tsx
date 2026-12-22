"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  FileCheck2,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";

const PILLARS = [
  {
    icon: Video,
    title: "Same-Day Video Consults",
    description:
      "Speak face-to-face with a board-certified specialist from home — no traffic, no waiting rooms.",
    accent: "from-teal-500 to-cyan-500",
    iconBg: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
  },
  {
    icon: ShieldCheck,
    title: "100% BMDC-Verified Doctors",
    description:
      "Every doctor's registration number and medical license is manually reviewed by our admin board.",
    accent: "from-cyan-500 to-sky-500",
    iconBg: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  },
  {
    icon: FileCheck2,
    title: "Digital Rx & PDF Receipts",
    description:
      "Receive structured digital prescriptions and downloadable SSLCommerz payment invoices instantly.",
    accent: "from-sky-500 to-blue-500",
    iconBg: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  },
  {
    icon: Bot,
    title: "Smart AI Symptom Triage",
    description:
      "Unsure who to visit? Our AI Health Assistant guides you to the right medical department in seconds.",
    accent: "from-emerald-500 to-teal-500",
    iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
];

export function WhyCareSyncSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
          <HeartHandshake className="h-3.5 w-3.5" />
          Designed for Peace of Mind
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Why Patients Love CareSync
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Everything you need for calm, transparent, reliable healthcare — built
          around verified specialists and real-time schedules.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.07 }}
              className="surface-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition duration-300 hover:-translate-y-1.5 hover:border-teal-300 hover:shadow-xl hover:shadow-teal-900/10 dark:hover:border-teal-500/40"
            >
              <span
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`}
              />
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 ${item.iconBg}`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* High-converting Care CTA Banner */}
      <motion.div
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="relative mt-14 overflow-hidden rounded-3xl bg-gradient-to-r from-teal-700 via-cyan-700 to-sky-700 px-6 py-10 text-center text-white shadow-2xl shadow-teal-900/20 sm:px-12 sm:py-12"
      >
        <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-teal-50 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Ready to take care of your health?
          </span>
          <h3 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Speak With a Verified Specialist Today
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-teal-50/90 sm:text-base">
            Compare doctor ratings, choose a guaranteed open time slot, and pay
            securely in under 60 seconds.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/doctors"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-teal-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-50"
            >
              Book a Doctor Now
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/ai-assistant"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <Bot className="h-4 w-4" />
              Try AI Health Check
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
