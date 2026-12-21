"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, FileDown, LayoutDashboard } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Appointment } from "@/types";
import { downloadConsultationInvoice } from "@/lib/pdf";
import { toast } from "sonner";

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId") || searchParams.get("tran_id") || "";
  const bookingRef = searchParams.get("ref") || "";
  const appointmentId = searchParams.get("appointmentId") || "";
  const [appointment, setAppointment] = React.useState<Appointment | null>(null);

  React.useEffect(() => {
    if (!appointmentId) return;
    apiRequest<{ appointment: Appointment }>(`/appointments/${appointmentId}`)
      .then((res) => setAppointment(res.appointment))
      .catch(() => {});
  }, [appointmentId]);

  const handleDownload = () => {
    if (!appointment) {
      toast.info("Open your Patient Dashboard to download the full PDF receipt.");
      return;
    }
    downloadConsultationInvoice(appointment);
    toast.success("Consultation invoice downloaded.");
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-14">
      <div className="surface-card w-full rounded-3xl p-8 text-center shadow-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">
          Payment Confirmed!
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your consultation slot is now guaranteed and recorded in your CareSync
          dashboard.
        </p>

        {(tranId || bookingRef) && (
          <div className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-4 text-left text-xs dark:bg-slate-800/70">
            {bookingRef && (
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Booking Ref</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {bookingRef}
                </span>
              </div>
            )}
            {tranId && (
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Transaction ID</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {tranId}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/patient"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <LayoutDashboard className="h-4 w-4" />
            View My Appointments
          </Link>
          {appointment && (
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <FileDown className="h-4 w-4" />
              Download PDF Invoice
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Confirming payment...</div>}>
      <PaymentSuccessInner />
    </Suspense>
  );
}
