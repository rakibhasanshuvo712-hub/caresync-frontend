"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, XCircle } from "lucide-react";

function PaymentFailInner() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason") || "The payment gateway declined or could not verify the transaction.";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-14">
      <div className="surface-card w-full rounded-3xl p-8 text-center shadow-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300">
          <XCircle className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">
          Payment Failed
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{reason}</p>
        <p className="mt-3 text-xs text-slate-500">
          No amount was charged. You can retry payment from your Patient Dashboard or
          choose a different time slot.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/patient"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Go to My Appointments
          </Link>
          <Link
            href="/doctors"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse Specialists
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading status...</div>}>
      <PaymentFailInner />
    </Suspense>
  );
}
