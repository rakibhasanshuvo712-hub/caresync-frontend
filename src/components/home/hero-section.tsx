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

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid items-center gap-8 sm:gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-teal-800 sm:gap-2 sm:px-3.5 sm:text-xs dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              BMDC-Verified Doctors • Secure SSLCommerz Checkout
            </div>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:mt-5 sm:text-5xl lg:text-[3.4rem] dark:text-white">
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
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm font-medium text-slate-800 outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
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

            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "BMDC Verified", value: "100%" },
                { label: "Avg. Wait Time", value: "< 10m" },
                { label: "PDF Prescriptions", value: "Instant" },
                { label: "Payment Security", value: "SSL 256" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-teal-100 bg-teal-50/50 px-3 py-2.5 dark:border-teal-500/15 dark:bg-teal-500/10"
                >
                  <p className="text-sm font-extrabold text-teal-700 dark:text-teal-300">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="animate-float-slow relative mx-auto max-w-md space-y-4">
              <div className="glass-card overflow-hidden rounded-3xl shadow-2xl shadow-teal-900/10">
                <div className="bg-gradient-to-r from-teal-600 to-sky-600 px-5 py-3 text-white">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-300" />
                      Available for Video Consultation Today
                    </span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                      LIVE
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6">
                  <div className="flex items-center gap-3 sm:gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/doctors/dr-farhana.jpg"
                      alt="Dr. Farhana Rahman"
                      width={72}
                      height={72}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover object-top ring-2 ring-teal-500/30 sm:h-18 sm:w-18"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-slate-900 sm:text-base dark:text-white">
                        Dr. Farhana Rahman
                      </p>
                      <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                        Senior Cardiologist • MBBS, MD
                      </p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        14+ yrs exp. • ★ 4.9 (28 reviews)
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {["10:00 AM", "11:30 AM", "04:00 PM"].map((slot, i) => (
                      <div
                        key={slot}
                        className={
                          i === 0
                            ? "rounded-xl border border-teal-500 bg-teal-50 py-2 text-center text-xs font-bold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
                            : "rounded-xl border border-slate-200 bg-slate-50 py-2 text-center text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }
                      >
                        {slot}
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Consultation Fee
                      </p>
                      <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                        ৳1,500
                      </p>
                    </div>
                    <Link
                      href="/doctors"
                      className="btn-gradient rounded-xl px-4 py-2 text-xs font-semibold text-white"
                    >
                      Book Consultation
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <span className="inline-flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-emerald-600" />
                  Digital prescription &amp; PDF receipt included
                </span>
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
