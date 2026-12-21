import { CalendarClock, CreditCard, Search, Video } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/data/site-content";

const STEP_ICONS = [Search, CalendarClock, CreditCard, Video];
const STEP_COLORS = [
  "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300",
  "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
];
const STEP_ACCENTS = [
  "from-teal-500 to-cyan-500",
  "from-sky-500 to-blue-500",
  "from-indigo-500 to-violet-500",
  "from-emerald-500 to-teal-500",
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
          Simple Care Workflow
        </p>
        <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          How CareSync Works
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Four streamlined steps from symptom triage to confirmed specialist care.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS_STEPS.map((item, idx) => {
          const Icon = STEP_ICONS[idx] || Search;
          const color = STEP_COLORS[idx % STEP_COLORS.length];
          const accent = STEP_ACCENTS[idx % STEP_ACCENTS.length];
          return (
            <div
              key={item.step}
              className="surface-card relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
              <div className="flex items-center justify-between">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-2xl font-extrabold text-slate-200 dark:text-slate-800">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
