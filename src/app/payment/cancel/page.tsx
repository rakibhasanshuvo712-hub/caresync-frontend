import Link from "next/link";
import { AlertCircle, ArrowLeft } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-14">
      <div className="surface-card w-full rounded-3xl p-8 text-center shadow-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300">
          <AlertCircle className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-slate-900 dark:text-white">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          You cancelled the checkout session before completing payment. Your slot
          reservation remains unpaid and can be resumed or cancelled from your
          dashboard.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/patient"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Return to Dashboard
          </Link>
          <Link
            href="/doctors"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Find Specialists
          </Link>
        </div>
      </div>
    </div>
  );
}
