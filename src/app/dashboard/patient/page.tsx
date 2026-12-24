"use client";

import * as React from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  BarChart3,
  Bookmark,
  CalendarClock,
  CreditCard,
  FileDown,
  Loader2,
  Receipt,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/ui/route-guard";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useAuth } from "@/components/providers/auth-provider";
import { apiRequest } from "@/lib/api";
import type { Appointment, Doctor, PaymentTransaction } from "@/types";
import { cn, formatCurrency, formatDate, formatTime12h } from "@/lib/utils";
import { downloadConsultationInvoice } from "@/lib/pdf";

type Tab = "appointments" | "payments" | "saved" | "analytics";

const STATUS_CHART_COLORS = ["#0d9488", "#0284c7", "#f59e0b", "#ef4444", "#10b981"];

function PatientDashboardInner() {
  const { user, toggleSavedDoctor } = useAuth();
  const [tab, setTab] = React.useState<Tab>("appointments");
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [transactions, setTransactions] = React.useState<PaymentTransaction[]>([]);
  const [savedDoctors, setSavedDoctors] = React.useState<Doctor[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadErrors, setLoadErrors] = React.useState<string[]>([]);
  const [cancelTarget, setCancelTarget] = React.useState<Appointment | null>(null);
  const [cancelling, setCancelling] = React.useState(false);

  const savedDoctorIdsKey = (user?.savedDoctors || []).join(",");

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setLoadErrors([]);
    const errors: string[] = [];
    try {
      const [apptRes, txRes] = await Promise.allSettled([
        apiRequest<{ appointments: Appointment[] } | Appointment[]>(
          "/appointments/my"
        ),
        apiRequest<{ transactions: PaymentTransaction[] } | PaymentTransaction[]>(
          "/payments/my"
        ),
      ]);

      if (apptRes.status === "fulfilled") {
        const list = Array.isArray(apptRes.value)
          ? apptRes.value
          : apptRes.value.appointments || [];
        setAppointments(list);
      } else {
        errors.push("Could not load appointments.");
      }
      if (txRes.status === "fulfilled") {
        const list = Array.isArray(txRes.value)
          ? txRes.value
          : txRes.value.transactions || [];
        setTransactions(list);
      } else {
        errors.push("Could not load payment history.");
      }

      if (savedDoctorIdsKey) {
        try {
          const docRes = await apiRequest<{ doctors: Doctor[] } | Doctor[]>(
            "/users/saved-doctors"
          );
          setSavedDoctors(
            Array.isArray(docRes) ? docRes : docRes.doctors || []
          );
        } catch {
          setSavedDoctors([]);
          errors.push("Could not load saved specialists.");
        }
      } else {
        setSavedDoctors([]);
      }
      setLoadErrors(errors);
    } finally {
      setLoading(false);
    }
  }, [savedDoctorIdsKey]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiRequest(`/appointments/${cancelTarget._id}/cancel`, {
        method: "PATCH",
      });
      toast.success("Appointment cancelled successfully.");
      setCancelTarget(null);
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel appointment."
      );
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async (appointment: Appointment) => {
    try {
      const res = await apiRequest<{ paymentUrl?: string }>("/payments/init", {
        method: "POST",
        body: JSON.stringify({ appointmentId: appointment._id }),
      });
      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
      } else {
        toast.error("Payment gateway did not return a redirect URL.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to initiate payment."
      );
    }
  };

  const upcomingCount = appointments.filter(
    (a) => a.status === "Pending" || a.status === "Confirmed" || a.status === "In-Progress"
  ).length;
  const totalPaid = appointments
    .filter((a) => a.paymentStatus === "Paid")
    .reduce((sum, a) => sum + (a.fee || 0), 0);

  const statusChartData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of appointments) {
      counts[a.status] = (counts[a.status] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [appointments]);

  const modeChartData = React.useMemo(() => {
    const online = appointments.filter((a) => a.mode === "Online").length;
    const inPerson = appointments.filter((a) => a.mode === "In-Person").length;
    return [
      { mode: "Online Video", count: online },
      { mode: "In-Person Clinic", count: inPerson },
    ];
  }, [appointments]);

  const spendingChartData = React.useMemo(() => {
    const byMonth: Record<string, number> = {};
    for (const tx of transactions) {
      if (tx.status !== "Paid") continue;
      const d = new Date(tx.paidAt || tx.createdAt || Date.now());
      const label = Number.isNaN(d.getTime())
        ? "Other"
        : d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      byMonth[label] = (byMonth[label] || 0) + (tx.amount || 0);
    }
    return Object.entries(byMonth).map(([month, amount]) => ({ month, amount }));
  }, [transactions]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Patient Portal
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            Welcome, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track consultations, cancel pending slots, download PDF receipts, and
            manage saved specialists.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            href="/doctors"
            className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
          >
            + Book Specialist
          </Link>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Upcoming Visits</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {upcomingCount}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Appointments</p>
          <p className="mt-1 text-2xl font-extrabold text-teal-600 dark:text-teal-400">
            {appointments.length}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Paid</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-600 dark:text-sky-400">
            {formatCurrency(totalPaid)}
          </p>
        </div>
      </div>

      <div className="mt-7 flex flex-nowrap gap-2 overflow-x-auto border-b border-slate-200 pb-3 sm:flex-wrap dark:border-slate-800">
        {(
          [
            { id: "appointments", label: "My Appointments", icon: CalendarClock },
            { id: "payments", label: "Payment History", icon: Receipt },
            { id: "saved", label: "Saved Specialists", icon: Bookmark },
            { id: "analytics", label: "My Analytics", icon: BarChart3 },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition",
                tab === item.id
                  ? "bg-teal-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {!loading && loadErrors.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadErrors.join(" ")}</span>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="rounded-xl bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" />
          Loading your records...
        </div>
      )}

      {!loading && tab === "analytics" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="surface-card rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Appointments by Status
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Live breakdown of your consultations
            </p>
            <div className="mt-4 h-64 w-full">
              {statusChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={86}
                      paddingAngle={4}
                    >
                      {statusChartData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_CHART_COLORS[idx % STATUS_CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  Book your first consultation to see status analytics.
                </div>
              )}
            </div>
          </div>

          <div className="surface-card rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Consultation Mode Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Online video visits vs in-person clinic visits
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modeChartData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="mode" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0d9488" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-card rounded-3xl p-6 lg:col-span-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Healthcare Spending Over Time (৳ BDT)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Confirmed SSLCommerz payments grouped by month
            </p>
            <div className="mt-4 h-64 w-full">
              {spendingChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={spendingChartData}>
                    <defs>
                      <linearGradient id="patientSpendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#0284c7"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#patientSpendGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No paid transactions yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {!loading && tab === "appointments" && (
        <div className="mt-6 space-y-4">
          {appointments.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center">
              <p className="text-sm text-slate-500">
                You don’t have any appointments yet.
              </p>
              <Link
                href="/doctors"
                className="mt-4 inline-block rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Find a Specialist
              </Link>
            </div>
          ) : (
            appointments.map((appt) => (
              <div
                key={appt._id}
                className="surface-card flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {appt.doctorName}
                    </h3>
                    <StatusBadge status={appt.status} />
                    <StatusBadge status={appt.paymentStatus} />
                  </div>
                  <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
                    {appt.doctorSpecialty || "Specialist"} • {appt.clinicAffiliation}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(appt.date)} • {formatTime12h(appt.startTime)} –{" "}
                    {formatTime12h(appt.endTime)} • {appt.mode} •{" "}
                    <strong>{formatCurrency(appt.fee)}</strong>
                  </p>
                  {appt.bookingReference && (
                    <p className="font-mono text-[11px] text-slate-400">
                      Ref: {appt.bookingReference}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {appt.paymentStatus !== "Paid" && appt.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => handlePayNow(appt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      Pay Now
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      downloadConsultationInvoice(appt);
                      toast.success("PDF receipt downloaded.");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    PDF Receipt
                  </button>
                  {appt.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(appt)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {!loading && tab === "payments" && (
        <div className="surface-card mt-6 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Doctor</th>
                <th className="px-5 py-3">Gateway</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No payment transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                      {tx.transactionId}
                    </td>
                    <td className="px-5 py-3.5">{tx.doctorName}</td>
                    <td className="px-5 py-3.5 text-xs">{tx.gateway}</td>
                    <td className="px-5 py-3.5 font-semibold">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(tx.paidAt || tx.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === "saved" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedDoctors.length === 0 ? (
            <div className="surface-card col-span-full rounded-2xl p-10 text-center text-sm text-slate-500">
              You haven’t bookmarked any specialists yet. Click the bookmark icon on any
              doctor card to save them here.
            </div>
          ) : (
            savedDoctors.map((doc) => (
              <div
                key={doc._id}
                className="surface-card flex flex-col rounded-2xl p-5"
              >
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {doc.name}
                </h3>
                <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {doc.specialty}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {doc.clinicName} • {formatCurrency(doc.consultationFee)}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <Link
                    href={`/doctors/${doc._id}`}
                    className="flex-1 rounded-xl bg-teal-600 py-2 text-center text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    Book Now
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleSavedDoctor(doc._id);
                      loadData();
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Appointment?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel your appointment with ${cancelTarget.doctorName} on ${formatDate(cancelTarget.date)}?`
            : ""
        }
        confirmLabel="Yes, Cancel"
        variant="danger"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

export default function PatientDashboardPage() {
  return (
    <RouteGuard allowedRoles={["user", "admin"]}>
      <PatientDashboardInner />
    </RouteGuard>
  );
}
