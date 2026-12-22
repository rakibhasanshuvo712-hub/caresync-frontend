"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, RefreshCw, ServerCrash } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Doctor, PaginatedResponse } from "@/types";
import { DoctorCard } from "@/components/doctors/doctor-card";

export function FeaturedDoctorsSection() {
  const [doctors, setDoctors] = React.useState<Doctor[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadDoctors = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<PaginatedResponse<Doctor> | Doctor[]>(
        "/doctors?verifiedOnly=true&sort=rating_desc&limit=6",
        { auth: false }
      );
      const list = Array.isArray(data) ? data : data?.items || [];
      setDoctors(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load featured specialists right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Top-Rated & Verified
          </p>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Featured Medical Specialists
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Credentials manually verified by the CareSync medical board with live
            slot availability and upfront consultation pricing.
          </p>
        </div>

        <Link
          href="/doctors"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-teal-600 transition hover:text-teal-700 dark:text-teal-400"
        >
          Browse all specialists
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {[
          "Cardiology",
          "General Medicine",
          "Pediatrics",
          "Neurology",
          "Orthopedics",
          "Dermatology",
        ].map((dept) => (
          <Link
            key={dept}
            href={`/doctors?department=${encodeURIComponent(dept)}`}
            className="rounded-full border border-teal-200/80 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-500/60 dark:hover:text-teal-300"
          >
            {dept}
          </Link>
        ))}
      </div>

      {loading && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="surface-card h-64 animate-pulse rounded-2xl p-5"
            >
              <div className="flex gap-4">
                <div className="h-16 w-16 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
              <div className="mt-6 space-y-2">
                <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="surface-card mt-8 flex flex-col items-center justify-center rounded-2xl p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
            <ServerCrash className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
            Specialist Directory Unavailable
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {error} Connect the backend API via <code className="font-mono text-xs">NEXT_PUBLIC_API_URL</code> to load live MongoDB doctor records.
          </p>
          <button
            type="button"
            onClick={loadDoctors}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </button>
        </div>
      )}

      {!loading && !error && doctors.length === 0 && (
        <div className="surface-card mt-8 rounded-2xl p-10 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            No verified specialists have been published yet. Check back soon or explore departments below.
          </p>
        </div>
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor, index) => (
            <motion.div
              key={doctor._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
            >
              <DoctorCard doctor={doctor} />
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
