"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import type { Appointment, Doctor, TimeSlot } from "@/types";
import {
  cn,
  formatCurrency,
  formatDate,
  formatQualifications,
  formatTime12h,
  resolveDoctorAvatar,
} from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { StatusBadge } from "@/components/ui/status-badge";

export default function DoctorDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, toggleSavedDoctor } = useAuth();
  const doctorId = params?.id;

  const [doctor, setDoctor] = React.useState<Doctor | null>(null);
  const [slots, setSlots] = React.useState<TimeSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = React.useState<string>("");
  const [symptoms, setSymptoms] = React.useState("");
  const [medicalHistory, setMedicalHistory] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [booking, setBooking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    if (!doctorId) return;
    setLoading(true);
    setError(null);
    try {
      const [docRes, slotsRes] = await Promise.all([
        apiRequest<{ doctor: Doctor } | Doctor>(`/doctors/${doctorId}`, {
          auth: true,
        }),
        apiRequest<{ slots: TimeSlot[] } | TimeSlot[]>(
          `/slots?doctorId=${encodeURIComponent(doctorId)}`,
          { auth: false }
        ),
      ]);
      const resolvedDoctor =
        "doctor" in docRes ? docRes.doctor : (docRes as Doctor);
      const resolvedSlots = Array.isArray(slotsRes)
        ? slotsRes
        : slotsRes.slots || [];
      setDoctor(resolvedDoctor);
      setSlots(resolvedSlots);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load specialist profile and slots."
      );
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedSlot = slots.find((s) => s._id === selectedSlotId) || null;
  const isSaved = Boolean(doctor && user?.savedDoctors?.includes(doctor._id));
  const isDoctorVerified = Boolean(
    doctor?.isVerified && doctor?.verificationStatus === "verified"
  );
  const isOwnListing = Boolean(user && doctor?.userId && user._id === doctor.userId);

  const handleBookAndPay = async () => {
    if (!user) {
      toast.info("Please log in to book a consultation slot.");
      router.push("/login");
      return;
    }
    if (!doctor) return;
    if (!isDoctorVerified) {
      toast.error("This specialist is not currently verified or accepting bookings.");
      return;
    }
    if (isOwnListing) {
      toast.error("You cannot book an appointment with yourself.");
      return;
    }
    if (!selectedSlot) {
      toast.error("Please choose an available consultation time slot.");
      return;
    }

    setBooking(true);
    try {
      const bookingRes = await apiRequest<{ appointment: Appointment }>(
        "/appointments",
        {
          method: "POST",
          body: JSON.stringify({
            doctorId: doctor._id,
            slotId: selectedSlot._id,
            symptoms: symptoms.trim(),
            medicalHistory: medicalHistory.trim(),
          }),
        }
      );

      const appointment = bookingRes.appointment;
      toast.success("Slot reserved! Redirecting to secure payment gateway...");

      const paymentRes = await apiRequest<{ paymentUrl?: string; message?: string }>(
        "/payments/init",
        {
          method: "POST",
          body: JSON.stringify({
            appointmentId: appointment._id,
          }),
        }
      );

      if (paymentRes?.paymentUrl) {
        window.location.href = paymentRes.paymentUrl;
      } else {
        toast.info(
          "Appointment created as Pending. Complete payment from your Patient Dashboard."
        );
        router.push("/dashboard/patient");
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not book this slot. It may have just been taken."
      );
      loadData();
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
        <span className="text-sm text-slate-500">Loading specialist profile...</span>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Specialist Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {error || "This profile could not be retrieved."}
        </p>
        <Link
          href="/doctors"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>
      </div>
    );
  }

  const availableSlots = slots.filter((s) => s.status === "Available");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-teal-600 dark:text-slate-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Specialists
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="surface-card rounded-3xl p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br from-teal-500/20 to-sky-500/20 ring-2 ring-teal-500/25">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveDoctorAvatar(doctor)}
                  alt={doctor.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {doctor.name}
                      </h1>
                      {doctor.isVerified && (
                        <BadgeCheck className="h-5 w-5 text-sky-500" />
                      )}
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-teal-600 dark:text-teal-400">
                      {doctor.specialty} • {doctor.department}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {formatQualifications(doctor.qualifications)} • Reg:{" "}
                      {doctor.registrationNumber}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSavedDoctor(doctor._id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                      isSaved
                        ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-300"
                        : "border-slate-200 text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:text-slate-300"
                    )}
                  >
                    <Bookmark className={cn("h-3.5 w-3.5", isSaved && "fill-current")} />
                    {isSaved ? "Saved" : "Save"}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {(doctor.rating || 4.8).toFixed(1)} ({doctor.reviewCount || 0} reviews)
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {doctor.experienceYears}+ Years Experience
                  </span>
                  {doctor.consultationModes?.map((mode) => (
                    <span
                      key={mode}
                      className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 font-medium text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
                    >
                      {mode === "Online" && <Video className="h-3 w-3" />}
                      {mode}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <Building2 className="h-4 w-4 text-teal-600" />
                {doctor.clinicName}
              </div>
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <MapPin className="h-4 w-4 text-sky-600" />
                {doctor.location}
              </div>
            </div>
          </div>

          <div className="surface-card rounded-3xl p-7">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              About the Specialist
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {doctor.bio}
            </p>
            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Credentials verified by CareSync Administration. Slot collision protection is active.
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="surface-card sticky top-24 rounded-3xl p-6 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Consultation Fee
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {formatCurrency(
                    selectedSlot?.consultationFee ?? doctor.consultationFee
                  )}
                </p>
              </div>
              <StatusBadge status={availableSlots.length > 0 ? "Available" : "Pending"} />
            </div>

            <div className="mt-5">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <CalendarClock className="h-4 w-4 text-teal-600" />
                Select a Guaranteed Slot
              </h3>

              {availableSlots.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                  No open slots are currently published for this specialist. Please check
                  back soon or browse another doctor in {doctor.department}.
                </p>
              ) : (
                <div className="mt-3 grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {availableSlots.map((slot) => {
                    const active = slot._id === selectedSlotId;
                    return (
                      <button
                        key={slot._id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot._id)}
                        className={cn(
                          "rounded-2xl border p-3 text-left transition",
                          active
                            ? "border-teal-600 bg-teal-50 ring-2 ring-teal-500/20 dark:bg-teal-500/15"
                            : "border-slate-200 hover:border-teal-300 dark:border-slate-700"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {formatDate(slot.date)}
                          </span>
                          {active && (
                            <CheckCircle2 className="h-4 w-4 text-teal-600" />
                          )}
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-teal-700 dark:text-teal-300">
                          {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {slot.mode} • {formatCurrency(slot.consultationFee)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Symptoms (optional)
                </label>
                <textarea
                  rows={2}
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Briefly describe what you'd like to discuss..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Relevant Medical History / Medications (optional)
                </label>
                <textarea
                  rows={2}
                  value={medicalHistory}
                  onChange={(e) => setMedicalHistory(e.target.value)}
                  placeholder="Allergies, current medications, chronic conditions..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {!isDoctorVerified && (
              <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                Preview mode: This specialist profile is currently{" "}
                <strong>{doctor.verificationStatus}</strong> and is not open for patient
                bookings.
              </div>
            )}

            {isOwnListing && (
              <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50 p-3.5 text-xs font-medium text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
                This is your own specialist listing. Manage your slots and patient queue
                from the Specialist Portal.
              </div>
            )}

            <button
              type="button"
              disabled={!selectedSlot || booking || !isDoctorVerified || isOwnListing}
              onClick={handleBookAndPay}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              {booking
                ? "Reserving Slot & Opening Payment..."
                : "Confirm Slot & Pay Securely"}
            </button>

            <p className="mt-3 text-center text-[11px] text-slate-500 dark:text-slate-400">
              Secured via SSLCommerz / Stripe sandbox. Instant PDF invoice issued after confirmation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
