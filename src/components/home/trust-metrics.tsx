"use client";

import * as React from "react";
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
    <section className="border-t border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-3xl bg-gradient-to-r from-teal-600 via-cyan-600 to-indigo-600 p-8 text-white shadow-xl shadow-cyan-900/15 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_METRICS.map((metric) => (
            <div key={metric.label} className="text-center">
              <p className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-teal-100">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
              Patient & Clinician Voices
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Trusted for Calm, Transparent Healthcare
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every review comes from verified CareSync appointments and clinic
              partnerships committed to clear schedules and clinical integrity.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/doctors"
                className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
              >
                Book a Specialist
              </Link>
              <Link
                href="/about"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Our Clinical Standards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="surface-card relative rounded-3xl p-8 shadow-sm">
              <Quote className="h-9 w-9 text-teal-200 dark:text-teal-800" />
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
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-teal-300 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next testimonial"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-teal-300 hover:text-teal-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
