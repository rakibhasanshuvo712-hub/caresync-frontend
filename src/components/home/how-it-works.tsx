"use client";

import { motion } from "framer-motion";
import { CalendarClock, CreditCard, Search, Video } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/data/site-content";

const STEP_ICONS = [Search, CalendarClock, CreditCard, Video];
const STEP_COLORS = [
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
];
const STEP_ACCENTS = [
  "from-indigo-500 to-violet-500",
  "from-violet-500 to-fuchsia-500",
  "from-sky-500 to-indigo-500",
  "from-emerald-500 to-sky-500",
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45 }}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Simple Care Workflow
        </p>
        <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          How CareSync Works
        </h2>
        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400">
          Four streamlined steps from symptom triage to confirmed specialist care.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS_STEPS.map((item, idx) => {
          const Icon = STEP_ICONS[idx] || Search;
          const color = STEP_COLORS[idx % STEP_COLORS.length];
          const accent = STEP_ACCENTS[idx % STEP_ACCENTS.length];
          return (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="surface-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/10 dark:hover:border-indigo-500/40"
            >
              <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
              <div className="flex items-center justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 ${color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-3xl font-extrabold text-slate-200 transition group-hover:text-indigo-200 dark:text-slate-800 dark:group-hover:text-indigo-900">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
