"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bot,
  CalendarCheck2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import { DEPARTMENTS, POPULAR_CITIES } from "@/data/site-content";

export function HeroSection() {
  const router = useRouter();
  const [specialty, setSpecialty] = React.useState("");
  const [location, setLocation] = React.useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (specialty.trim()) params.set("department", specialty.trim());
    if (location.trim()) params.set("location", location.trim());
    router.push(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="relative overflow-hidden border-b border-teal-100 bg-white bg-grid-medical dark:border-slate-800 dark:bg-slate-950">
      <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl dark:bg-teal-500/15" />
      <div className="pointer-events-none absolute -bottom-24 left-0 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/15" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-400/15 blur-3xl dark:bg-emerald-500/10" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              BMDC-Verified Doctors • Secure SSLCommerz Checkout
            </div>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] dark:text-white">
              Consult Trusted Doctors,{" "}
              <span className="animate-gradient-text bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 bg-clip-text text-transparent dark:from-teal-300 dark:via-cyan-300 dark:to-sky-400">
                Online or In-Clinic.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Connect with board-certified doctors, inspect real-time clinic and
              video availability, get AI-guided symptom triage, and confirm your
              visit with transparent pricing and instant PDF receipts.
            </p>

            <form
              onSubmit={handleSearch}
              className="surface-card mt-8 grid gap-3 rounded-2xl border-teal-200/70 p-3 shadow-xl shadow-teal-900/5 sm:grid-cols-12 dark:border-teal-500/20"
            >
              <div className="relative sm:col-span-5">
                <Stethoscope className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-teal-600" />
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  aria-label="Select specialty"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">All Medical Specialties</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept.name} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative sm:col-span-4">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Select city or mode"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <option value="">Any City / Video</option>
                  {POPULAR_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="btn-gradient inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm sm:col-span-3"
              >
                <Search className="h-4 w-4" />
                Find Doctor
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
              <Link
                href="/ai-assistant"
                className="inline-flex items-center gap-1.5 text-sky-700 hover:underline dark:text-sky-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Not sure which specialist? Try AI Health Assistant
              </Link>
              <span className="hidden h-3 w-px bg-slate-300 sm:inline-block dark:bg-slate-700" />
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck2 className="h-3.5 w-3.5 text-emerald-600" />
                Same-day telehealth available
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="animate-float-slow relative mx-auto max-w-md space-y-4">
              <div className="glass-card rounded-3xl p-6 shadow-2xl shadow-indigo-500/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Live Care Preview
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      Smart Triage & Booking
                    </h2>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 text-white shadow-lg shadow-indigo-500/30">
                    <Bot className="h-5 w-5" />
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="rounded-2xl bg-slate-100 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    “I’ve had mild chest tightness and fatigue after climbing stairs for 3 days.”
                  </div>
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3.5 text-xs leading-relaxed text-slate-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-100">
                    <p className="font-bold text-indigo-800 dark:text-indigo-300">
                      Recommended: Cardiology Consultation
                    </p>
                    <p className="mt-1">
                      If symptoms worsen or occur at rest, seek urgent emergency care immediately. Otherwise, schedule a prompt evaluation with a verified Cardiologist.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">240+</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Doctors</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900">
                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">98.4%</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Satisfaction</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900">
                    <p className="text-sm font-bold text-sky-600 dark:text-sky-400">SSL</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Encrypted</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <span>Instant booking confirmation & PDF invoice</span>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  VERIFIED
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
