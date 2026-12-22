"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { PATIENT_TESTIMONIALS, TRUST_METRICS } from "@/data/site-content";
import Link from "next/link";

export function TrustMetricsSection() {
  const [activeIndex, setActiveIndex] = React.useState(0);

  const prev = () =>
    setActiveIndex(
      (i) => (i - 1 + PATIENT_TESTIMONIALS.length) % PATIENT_TESTIMONIALS.length
    );
  const next = () =>
    setActiveIndex((i) => (i + 1) % PATIENT_TESTIMONIALS.length);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % PATIENT_TESTIMONIALS.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const current = PATIENT_TESTIMONIALS[activeIndex];

  return (
    <section className="border-t border-slate-200/80 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600 p-8 text-white shadow-2xl shadow-indigo-900/20 sm:p-10"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-sky-300/20 blur-2xl" />
          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_METRICS.map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl bg-white/10 px-4 py-5 text-center backdrop-blur-sm"
              >
                <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-100">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Patient & Clinician Voices
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Trusted for Calm, Transparent Healthcare
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every review comes from verified CareSync appointments and clinic
              partnerships committed to clear schedules and clinical integrity.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/doctors"
                className="btn-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
              >
                Book a Specialist
              </Link>
              <Link
                href="/about"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Our Clinical Standards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="surface-card relative overflow-hidden rounded-3xl p-8 shadow-lg shadow-indigo-500/5">
              <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500" />
              <Quote className="h-9 w-9 text-indigo-200 dark:text-indigo-800" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mt-3 flex items-center gap-1 text-amber-500">
                    {Array.from({ length: current.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-200">
                    “{current.quote}”
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {current.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {current.role}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={prev}
                        aria-label="Previous testimonial"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={next}
                        aria-label="Next testimonial"
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
