"use client";

import * as React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Bookmark,
  Building2,
  MapPin,
  Star,
  Video,
} from "lucide-react";
import type { Doctor } from "@/types";
import {
  cn,
  formatCurrency,
  formatQualifications,
  getInitials,
  resolveDoctorAvatar,
} from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { toast } from "sonner";

interface DoctorCardProps {
  doctor: Doctor;
}

export function DoctorCard({ doctor }: DoctorCardProps) {
  const { user, toggleSavedDoctor } = useAuth();
  const [saving, setSaving] = React.useState(false);

  const isSaved = Boolean(user?.savedDoctors?.includes(doctor._id));
  const avatarSrc = resolveDoctorAvatar(doctor);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      await toggleSavedDoctor(doctor._id);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update saved specialists."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="surface-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-5 shadow-xs transition duration-300 hover:-translate-y-1.5 hover:border-teal-400 hover:shadow-xl hover:shadow-teal-900/10 dark:hover:border-teal-500/50">
      <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500 opacity-0 transition duration-300 group-hover:opacity-100" />
      <div className="flex items-start gap-4">
        <div className="relative h-16 w-16 shrink-0 rounded-2xl bg-gradient-to-br from-teal-500/20 to-sky-500/20 ring-2 ring-teal-500/25">
          {avatarSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarSrc}
              alt={doctor.name}
              width={64}
              height={64}
              loading="lazy"
              decoding="async"
              className="h-full w-full rounded-2xl object-cover object-top transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-2xl text-lg font-bold text-teal-700 dark:text-teal-300">
              {getInitials(doctor.name)}
            </div>
          )}
          <span
            title="Available for consultation"
            className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                  {doctor.name}
                </h3>
                {doctor.isVerified && (
                  <BadgeCheck
                    className="h-4 w-4 shrink-0 text-sky-500"
                    aria-label="Verified Specialist"
                  />
                )}
              </div>
              <p className="truncate text-xs font-semibold text-teal-600 dark:text-teal-400">
                {doctor.specialty || doctor.department}
              </p>
            </div>

            <button
              type="button"
              onClick={handleBookmark}
              disabled={saving}
              aria-label={isSaved ? "Remove bookmark" : "Save specialist"}
              title={isSaved ? "Saved" : "Save specialist"}
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition",
                isSaved
                  ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-300"
                  : "border-slate-200 text-slate-400 hover:border-teal-300 hover:text-teal-600 dark:border-slate-700 dark:hover:border-teal-500/40"
              )}
            >
              <Bookmark className={cn("h-4 w-4", isSaved && "fill-current")} />
            </button>
          </div>

          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            {formatQualifications(doctor.qualifications)} • {doctor.experienceYears}+ yrs exp.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{doctor.clinicName}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{doctor.location}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Star className="h-3 w-3 fill-current" />
            {(doctor.rating || 4.8).toFixed(1)}
            <span className="font-normal text-amber-600/80 dark:text-amber-300/80">
              ({doctor.reviewCount || 0})
            </span>
          </span>
          {doctor.consultationModes?.includes("Online") && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 font-medium text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
              <Video className="h-3 w-3" />
              Video
            </span>
          )}
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {doctor.department}
          </span>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Consultation Fee
          </p>
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            {formatCurrency(doctor.consultationFee)}
          </p>
        </div>

        <Link
          href={`/doctors/${doctor._id}`}
          className="btn-gradient rounded-xl px-4 py-2 text-xs font-semibold text-white"
        >
          Book Consultation
        </Link>
      </div>
    </article>
  );
}
