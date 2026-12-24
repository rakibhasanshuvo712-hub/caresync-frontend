"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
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
  BadgeCheck,
  Ban,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/ui/route-guard";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useAuth } from "@/components/providers/auth-provider";
import { apiRequest } from "@/lib/api";
import type {
  AdminOverviewAnalytics,
  Doctor,
  PaymentTransaction,
  User,
  UserRole,
  VerificationStatus,
} from "@/types";
import {
  cn,
  formatCurrency,
  formatDate,
  formatQualifications,
  isDraftRegistrationNumber,
} from "@/lib/utils";

type Tab = "analytics" | "doctors" | "users" | "transactions";
const VALID_TABS: Tab[] = ["analytics", "doctors", "users", "transactions"];
type DoctorFilter = "all" | VerificationStatus;

function AdminDashboardInner() {
  const { user: currentAdmin } = useAuth();
  const searchParams = useSearchParams();
  const [tab, setTab] = React.useState<Tab>(() => {
    const t = searchParams.get("tab") as Tab | null;
    return t && VALID_TABS.includes(t) ? t : "analytics";
  });
  const [docFilter, setDocFilter] = React.useState<DoctorFilter>("all");
  const [overview, setOverview] = React.useState<AdminOverviewAnalytics | null>(
    null
  );
  const [doctors, setDoctors] = React.useState<Doctor[]>([]);
  const [users, setUsers] = React.useState<User[]>([]);
  const [transactions, setTransactions] = React.useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadErrors, setLoadErrors] = React.useState<string[]>([]);
  const [banTarget, setBanTarget] = React.useState<User | null>(null);
  const [updatingBan, setUpdatingBan] = React.useState(false);
  const [rejectTarget, setRejectTarget] = React.useState<Doctor | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [updatingReject, setUpdatingReject] = React.useState(false);
  const [roleTarget, setRoleTarget] = React.useState<{
    user: User;
    nextRole: UserRole;
  } | null>(null);
  const [updatingRole, setUpdatingRole] = React.useState(false);

  React.useEffect(() => {
    const t = searchParams.get("tab") as Tab | null;
    if (t && VALID_TABS.includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setLoadErrors([]);
    const errors: string[] = [];
    try {
      const [ovRes, docRes, usrRes, txRes] = await Promise.allSettled([
        apiRequest<AdminOverviewAnalytics>("/admin/analytics"),
        apiRequest<{ doctors: Doctor[] } | Doctor[]>("/admin/doctors"),
        apiRequest<{ users: User[] } | User[]>("/admin/users"),
        apiRequest<{ transactions: PaymentTransaction[] } | PaymentTransaction[]>(
          "/admin/transactions"
        ),
      ]);

      if (ovRes.status === "fulfilled") {
        setOverview(ovRes.value);
      } else {
        errors.push("Analytics failed to load.");
      }
      if (docRes.status === "fulfilled") {
        setDoctors(
          Array.isArray(docRes.value) ? docRes.value : docRes.value.doctors || []
        );
      } else {
        const msg =
          docRes.reason instanceof Error ? docRes.reason.message : "Unknown error";
        errors.push(`Doctor requests failed to load (${msg}).`);
      }
      if (usrRes.status === "fulfilled") {
        setUsers(
          Array.isArray(usrRes.value) ? usrRes.value : usrRes.value.users || []
        );
      } else {
        errors.push("Users failed to load.");
      }
      if (txRes.status === "fulfilled") {
        setTransactions(
          Array.isArray(txRes.value)
            ? txRes.value
            : txRes.value.transactions || []
        );
      } else {
        errors.push("Transactions failed to load.");
      }
      setLoadErrors(errors);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const updateDoctorVerification = async (
    doctorId: string,
    verificationStatus: VerificationStatus,
    rejectionReason?: string
  ) => {
    try {
      await apiRequest(`/admin/doctors/${doctorId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({
          verificationStatus,
          ...(rejectionReason !== undefined ? { rejectionReason } : {}),
        }),
      });
      toast.success(`Doctor status updated to ${verificationStatus}.`);
      loadData();
      return true;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update doctor status."
      );
      return false;
    }
  };

  const confirmRejectDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setUpdatingReject(true);
    try {
      const ok = await updateDoctorVerification(
        rejectTarget._id,
        "rejected",
        rejectReason.trim()
      );
      if (ok) {
        setRejectTarget(null);
        setRejectReason("");
      }
    } finally {
      setUpdatingReject(false);
    }
  };

  const submittedPendingCount = React.useMemo(
    () =>
      doctors.filter(
        (d) =>
          d.verificationStatus === "pending" &&
          !isDraftRegistrationNumber(d.registrationNumber)
      ).length,
    [doctors]
  );

  const draftPendingCount = React.useMemo(
    () =>
      doctors.filter(
        (d) =>
          d.verificationStatus === "pending" &&
          isDraftRegistrationNumber(d.registrationNumber)
      ).length,
    [doctors]
  );

  const filteredDoctors = React.useMemo(() => {
    const base =
      docFilter === "all"
        ? doctors
        : doctors.filter((d) => d.verificationStatus === docFilter);
    return [...base].sort((a, b) => {
      const rank = (d: Doctor) => {
        if (d.verificationStatus === "pending") {
          return isDraftRegistrationNumber(d.registrationNumber) ? 1 : 0;
        }
        if (d.verificationStatus === "verified") return 2;
        if (d.verificationStatus === "rejected") return 3;
        return 4;
      };
      return rank(a) - rank(b);
    });
  }, [doctors, docFilter]);

  const confirmUpdateUserRole = async () => {
    if (!roleTarget) return;
    setUpdatingRole(true);
    try {
      await apiRequest(`/admin/users/${roleTarget.user._id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: roleTarget.nextRole }),
      });
      toast.success(
        `${roleTarget.user.name}'s role updated to ${roleTarget.nextRole}.`
      );
      setRoleTarget(null);
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user role."
      );
    } finally {
      setUpdatingRole(false);
    }
  };

  const confirmToggleUserBan = async () => {
    if (!banTarget) return;
    const nextIsActive = banTarget.isActive === false;
    setUpdatingBan(true);
    try {
      const res = await apiRequest<{ message?: string }>(
        `/admin/users/${banTarget._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextIsActive }),
        }
      );
      toast.success(
        res.message ||
          (nextIsActive
            ? `${banTarget.name} has been unbanned.`
            : `${banTarget.name} has been banned.`)
      );
      setBanTarget(null);
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update user status."
      );
    } finally {
      setUpdatingBan(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Administration Console
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            Platform Governance & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Verify specialist credentials, monitor SSLCommerz/Stripe transactions,
            manage roles, and track platform growth.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      <div className="mt-7 flex flex-nowrap gap-2 overflow-x-auto border-b border-slate-200 pb-3 sm:flex-wrap dark:border-slate-800">
        {(
          [
            { id: "analytics", label: "Global Analytics", icon: BarChart3 },
            { id: "doctors", label: "Doctor Verification", icon: ShieldCheck },
            { id: "users", label: "Users & Access", icon: Users },
            { id: "transactions", label: "Transaction Audit", icon: Receipt },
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
                  ? "btn-gradient text-white"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
              {item.id === "doctors" && submittedPendingCount > 0 && (
                <span
                  className={cn(
                    "ml-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold",
                    tab === item.id
                      ? "bg-white/25 text-white"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-500/25 dark:text-amber-200"
                  )}
                >
                  {submittedPendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {!loading && loadErrors.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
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
          Loading platform metrics...
        </div>
      )}

      {!loading && tab === "analytics" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Platform Revenue</p>
              <p className="mt-1 text-2xl font-extrabold text-teal-600 dark:text-teal-400">
                {formatCurrency(overview?.totalRevenue || 0)}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Users</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                {overview?.totalUsers || 0}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Active Appointments</p>
              <p className="mt-1 text-2xl font-extrabold text-sky-600 dark:text-sky-400">
                {overview?.activeAppointments || 0}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Pending Verifications</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-500">
                {overview?.pendingVerifications || 0}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Platform Revenue
              </h2>
              <div className="mt-4 h-64 w-full">
                {overview?.monthlyRevenue && overview.monthlyRevenue.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                      <XAxis dataKey="month" fontSize={12} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    Awaiting backend analytics from GET /api/admin/analytics.
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Top Specialties by Appointments
              </h2>
              <div className="mt-4 h-64 w-full">
                {overview?.topSpecialties && overview.topSpecialties.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={overview.topSpecialties.map((item) => ({
                        ...item,
                        appointments: item.appointments ?? item.bookings ?? 0,
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                      <XAxis dataKey="department" fontSize={11} />
                      <YAxis fontSize={12} />
                      <Tooltip />
                      <Bar
                        dataKey="appointments"
                        fill="#0284c7"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No specialty distribution data yet.
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Users by Role Distribution
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Patients vs Doctors / Operators vs Admins
              </p>
              <div className="mt-4 h-64 w-full">
                {users.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          {
                            name: "Patients",
                            value: users.filter((u) => u.role === "user").length,
                          },
                          {
                            name: "Doctors",
                            value: users.filter((u) => u.role === "operator").length,
                          },
                          {
                            name: "Admins",
                            value: users.filter((u) => u.role === "admin").length,
                          },
                        ].filter((d) => d.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={86}
                        paddingAngle={4}
                      >
                        <Cell fill="#0d9488" />
                        <Cell fill="#0284c7" />
                        <Cell fill="#f59e0b" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No user role data yet.
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-3xl p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Account Status (Active vs Banned)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Live platform access status overview
              </p>
              <div className="mt-4 h-64 w-full">
                {users.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          {
                            name: "Active",
                            value: users.filter((u) => u.isActive !== false).length,
                          },
                          {
                            name: "Banned",
                            value: users.filter((u) => u.isActive === false).length,
                          },
                        ].filter((d) => d.value > 0)}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={86}
                        paddingAngle={4}
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No user status data yet.
                  </div>
                )}
              </div>
            </div>

            <div className="surface-card rounded-3xl p-6 lg:col-span-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Transaction Status Breakdown
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                SSLCommerz payments grouped by status
              </p>
              <div className="mt-4 h-64 w-full">
                {transactions.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={["Paid", "Unpaid", "Failed", "Cancelled"].map(
                        (st) => ({
                          status: st,
                          count: transactions.filter((t) => t.status === st)
                            .length,
                        })
                      )}
                    >
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                      <XAxis dataKey="status" fontSize={12} />
                      <YAxis allowDecimals={false} fontSize={12} />
                      <Tooltip />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                        <Cell fill="#10b981" />
                        <Cell fill="#f59e0b" />
                        <Cell fill="#ef4444" />
                        <Cell fill="#64748b" />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No transactions recorded yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && tab === "doctors" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: `All (${doctors.length})` },
                  {
                    id: "pending",
                    label: `Pending (${doctors.filter((d) => d.verificationStatus === "pending").length})`,
                  },
                  {
                    id: "verified",
                    label: `Verified (${doctors.filter((d) => d.verificationStatus === "verified").length})`,
                  },
                  {
                    id: "rejected",
                    label: `Rejected (${doctors.filter((d) => d.verificationStatus === "rejected").length})`,
                  },
                  {
                    id: "suspended",
                    label: `Suspended (${doctors.filter((d) => d.verificationStatus === "suspended").length})`,
                  },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setDocFilter(f.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-semibold transition",
                    docFilter === f.id
                      ? "border-teal-600 bg-teal-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-teal-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {draftPendingCount > 0 && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {draftPendingCount} legacy incomplete draft(s) awaiting doctor
                submission
              </p>
            )}
          </div>

          {filteredDoctors.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
              No specialist applications match this filter.
            </div>
          ) : (
            filteredDoctors.map((doc) => {
              const isDraft = isDraftRegistrationNumber(doc.registrationNumber);
              return (
              <div
                key={doc._id}
                className="surface-card flex flex-col gap-4 rounded-2xl p-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {doc.name}
                    </h3>
                    {doc.isVerified && (
                      <BadgeCheck className="h-4 w-4 text-sky-500" />
                    )}
                    <StatusBadge status={doc.verificationStatus} />
                    {isDraft && doc.verificationStatus === "pending" && (
                      <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Incomplete Draft
                      </span>
                    )}
                  </div>
                  {doc.email && (
                    <p className="text-xs text-slate-500">{doc.email}</p>
                  )}
                  <p className="text-xs text-slate-500">
                    {doc.specialty} • {doc.department} • Reg:{" "}
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {doc.registrationNumber}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    {doc.clinicName} ({doc.location}) • {doc.experienceYears} yrs
                    exp. • Fee: {formatCurrency(doc.consultationFee)}
                  </p>
                  {doc.qualifications && (
                    <p className="text-xs text-slate-500">
                      <strong>Qualifications:</strong>{" "}
                      {formatQualifications(doc.qualifications)}
                    </p>
                  )}
                  {doc.bio && (
                    <p className="max-w-2xl text-xs text-slate-600 dark:text-slate-400">
                      {doc.bio}
                    </p>
                  )}
                  {doc.rejectionReason && doc.verificationStatus === "rejected" && (
                    <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      Rejection reason: {doc.rejectionReason}
                    </p>
                  )}
                  {doc.licenseDocumentUrl && (
                    <a
                      href={doc.licenseDocumentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                    >
                      Inspect License Certificate
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {doc.verificationStatus !== "verified" && (
                    <button
                      type="button"
                      onClick={() => updateDoctorVerification(doc._id, "verified")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {doc.verificationStatus === "suspended"
                        ? "Reactivate"
                        : "Approve"}
                    </button>
                  )}
                  {doc.verificationStatus !== "rejected" && (
                    <button
                      type="button"
                      onClick={() => {
                        setRejectTarget(doc);
                        setRejectReason("");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-300 dark:hover:bg-rose-500/15"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Deny
                    </button>
                  )}
                  {doc.verificationStatus !== "suspended" && (
                    <button
                      type="button"
                      onClick={() => updateDoctorVerification(doc._id, "suspended")}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </div>
              );
            })
          )}
        </div>
      )}

      {!loading && tab === "users" && (
        <div className="surface-card mt-6 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No users retrieved yet.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const isBanned = u.isActive === false;
                  const isSelf = currentAdmin?._id === u._id;
                  return (
                    <tr
                      key={u._id}
                      className={isBanned ? "bg-rose-50/40 dark:bg-rose-950/15" : ""}
                    >
                      <td className="px-5 py-3 font-semibold">{u.name}</td>
                      <td className="px-5 py-3 text-xs text-slate-500">
                        {u.email}
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => {
                            const nextRole = e.target.value as UserRole;
                            if (nextRole !== u.role) {
                              setRoleTarget({ user: u, nextRole });
                            }
                          }}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800"
                        >
                          <option value="user">Patient (user)</option>
                          <option value="operator">Specialist (operator)</option>
                          <option value="admin">Admin (admin)</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        {isBanned ? (
                          <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300">
                            Banned
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {isSelf ? (
                          <span className="text-xs font-medium text-slate-400">
                            You
                          </span>
                        ) : isBanned ? (
                          <button
                            type="button"
                            onClick={() => setBanTarget(u)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Unban
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setBanTarget(u)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-600 dark:hover:text-white"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Ban User
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === "transactions" && (
        <div className="surface-card mt-6 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Patient</th>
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
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No platform transactions recorded yet.
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-5 py-3 font-mono text-xs font-semibold">
                      {tx.transactionId}
                    </td>
                    <td className="px-5 py-3">{tx.patientName}</td>
                    <td className="px-5 py-3">{tx.doctorName}</td>
                    <td className="px-5 py-3 text-xs">{tx.gateway}</td>
                    <td className="px-5 py-3 font-semibold">
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {formatDate(tx.paidAt || tx.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal
        open={Boolean(roleTarget)}
        title={
          roleTarget?.nextRole === "admin"
            ? `Grant Admin Access to ${roleTarget.user.name}?`
            : `Change ${roleTarget?.user.name}'s Role?`
        }
        description={
          roleTarget
            ? roleTarget.nextRole === "admin"
              ? `This grants FULL administrator privileges to ${roleTarget.user.email} and suspends any linked public doctor listing. Only do this for trusted administrators.`
              : roleTarget.user.role === "operator"
                ? `Changing ${roleTarget.user.name} from Specialist (operator) to ${roleTarget.nextRole} will immediately suspend any linked public doctor listing.`
                : `Change ${roleTarget.user.name}'s role from ${roleTarget.user.role} to ${roleTarget.nextRole}?`
            : ""
        }
        confirmLabel={
          roleTarget?.nextRole === "admin"
            ? "Grant Admin Access"
            : "Confirm Role Change"
        }
        variant={
          roleTarget?.nextRole === "admin" ||
          roleTarget?.user.role === "operator"
            ? "danger"
            : "default"
        }
        loading={updatingRole}
        onConfirm={confirmUpdateUserRole}
        onCancel={() => setRoleTarget(null)}
      />

      <ConfirmModal
        open={Boolean(banTarget)}
        title={
          banTarget?.isActive === false
            ? `Unban ${banTarget?.name}?`
            : `Ban ${banTarget?.name}?`
        }
        description={
          banTarget?.isActive === false
            ? "This restores login access for this user account."
            : "This immediately blocks login access (email/password and Google Sign-In) for this user. If they are a doctor, their public listing will also be suspended."
        }
        confirmLabel={banTarget?.isActive === false ? "Unban User" : "Ban User"}
        variant={banTarget?.isActive === false ? "default" : "danger"}
        loading={updatingBan}
        onConfirm={confirmToggleUserBan}
        onCancel={() => setBanTarget(null)}
      />

      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={confirmRejectDoctor}
            className="surface-card w-full max-w-md space-y-4 rounded-3xl p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Deny Application — {rejectTarget.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Optionally provide a reason so the specialist knows what to fix
              before re-submitting.
            </p>
            <textarea
              rows={3}
              maxLength={500}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., BMDC registration number could not be verified..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={updatingReject}
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason("");
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updatingReject}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {updatingReject ? "Denying..." : "Deny Application"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RouteGuard allowedRoles={["admin"]}>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" />
            Loading administration console...
          </div>
        }
      >
        <AdminDashboardInner />
      </Suspense>
    </RouteGuard>
  );
}
