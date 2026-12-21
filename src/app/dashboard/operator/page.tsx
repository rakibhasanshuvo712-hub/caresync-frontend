"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  CalendarPlus,
  ClipboardList,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/ui/route-guard";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useAuth } from "@/components/providers/auth-provider";
import { apiRequest } from "@/lib/api";
import type {
  Appointment,
  AppointmentStatus,
  ConsultationMode,
  OperatorAnalytics,
  TimeSlot,
} from "@/types";
import { cn, formatCurrency, formatDate, formatTime12h } from "@/lib/utils";

type Tab = "slots" | "queue" | "analytics";

function OperatorDashboardInner() {
  const { user } = useAuth();
  const [tab, setTab] = React.useState<Tab>("slots");
  const [slots, setSlots] = React.useState<TimeSlot[]>([]);
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [analytics, setAnalytics] = React.useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);

  // Create slot form
  const [date, setDate] = React.useState("");
  const [startTime, setStartTime] = React.useState("09:00");
  const [endTime, setEndTime] = React.useState("09:30");
  const [consultationFee, setConsultationFee] = React.useState("80");
  const [mode, setMode] = React.useState<ConsultationMode>("Online");
  const [creatingSlot, setCreatingSlot] = React.useState(false);

  // Delete slot confirm
  const [slotToDelete, setSlotToDelete] = React.useState<TimeSlot | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  // Prescription modal state
  const [rxAppt, setRxAppt] = React.useState<Appointment | null>(null);
  const [notes, setNotes] = React.useState("");
  const [medicine, setMedicine] = React.useState("");
  const [dosage, setDosage] = React.useState("");
  const [frequency, setFrequency] = React.useState("");
  const [duration, setDuration] = React.useState("");
  const [savingRx, setSavingRx] = React.useState(false);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const [slotsRes, queueRes, analyticsRes] = await Promise.allSettled([
        apiRequest<{ slots: TimeSlot[] } | TimeSlot[]>("/slots/my"),
        apiRequest<{ appointments: Appointment[] } | Appointment[]>(
          "/appointments/operator"
        ),
        apiRequest<OperatorAnalytics>("/analytics/operator"),
      ]);

      if (slotsRes.status === "fulfilled") {
        setSlots(
          Array.isArray(slotsRes.value)
            ? slotsRes.value
            : slotsRes.value.slots || []
        );
      }
      if (queueRes.status === "fulfilled") {
        setAppointments(
          Array.isArray(queueRes.value)
            ? queueRes.value
            : queueRes.value.appointments || []
        );
      }
      if (analyticsRes.status === "fulfilled") {
        setAnalytics(analyticsRes.value);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !startTime || !endTime) {
      toast.error("Date, start time, and end time are required.");
      return;
    }
    if (startTime >= endTime) {
      toast.error("End time must be after start time.");
      return;
    }
    setCreatingSlot(true);
    try {
      await apiRequest("/slots", {
        method: "POST",
        body: JSON.stringify({
          date,
          startTime,
          endTime,
          consultationFee: Number(consultationFee),
          mode,
        }),
      });
      toast.success("Time slot published! Doctor identity injected from session.");
      setDate("");
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not create slot (check for overlapping times)."
      );
    } finally {
      setCreatingSlot(false);
    }
  };

  const confirmDeleteSlot = async () => {
    if (!slotToDelete) return;
    setDeleting(true);
    try {
      await apiRequest(`/slots/${slotToDelete._id}`, { method: "DELETE" });
      toast.success("Time slot removed.");
      setSlotToDelete(null);
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete slot."
      );
    } finally {
      setDeleting(false);
    }
  };

  const updateAppointmentStatus = async (
    id: string,
    status: AppointmentStatus
  ) => {
    try {
      await apiRequest(`/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success(`Appointment marked as ${status}.`);
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update status."
      );
    }
  };

  const handleIssuePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rxAppt) return;
    setSavingRx(true);
    try {
      const prescription = medicine.trim()
        ? [
            {
              medicine: medicine.trim(),
              dosage: dosage.trim() || "As directed",
              frequency: frequency.trim() || "Once daily",
              duration: duration.trim() || "7 days",
            },
          ]
        : [];
      await apiRequest(`/appointments/${rxAppt._id}/notes`, {
        method: "PATCH",
        body: JSON.stringify({
          consultationNotes: notes.trim(),
          prescription,
        }),
      });
      toast.success("Digital prescription & consultation notes saved.");
      setRxAppt(null);
      setNotes("");
      setMedicine("");
      setDosage("");
      setFrequency("");
      setDuration("");
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to issue prescription."
      );
    } finally {
      setSavingRx(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Specialist / Clinic Operator Portal
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
            {user?.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage collision-free slots, run your patient queue, issue prescriptions,
            and inspect MongoDB aggregation analytics.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh Data
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {(
          [
            { id: "slots", label: "Manage Schedule & Slots", icon: CalendarPlus },
            { id: "queue", label: "My Patients Queue", icon: ClipboardList },
            { id: "analytics", label: "Analytics & Earnings", icon: BarChart3 },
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

      {loading && (
        <div className="flex items-center justify-center py-16 text-sm text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" />
          Loading operator workspace...
        </div>
      )}

      {!loading && tab === "slots" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateSlot}
            className="surface-card space-y-4 rounded-3xl p-6 lg:col-span-4"
          >
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Create Consultation Slot
            </h2>
            <p className="text-xs text-slate-500">
              Doctor ID, name, and clinic affiliation are automatically injected from
              your verified session token.
            </p>

            <div>
              <label className="mb-1 block text-xs font-semibold">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Start</label>
                <input
                  type="time"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">End</label>
                <input
                  type="time"
                  required
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Fee ($)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as ConsultationMode)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={creatingSlot}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-600 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {creatingSlot ? "Adding Slot..." : "Publish Slot"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Published Slots ({slots.length})
            </h2>
            {slots.length === 0 ? (
              <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
                No slots created yet. Use the form on the left to open your schedule.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {slots.map((slot) => (
                  <div
                    key={slot._id}
                    className="surface-card flex items-start justify-between rounded-2xl p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {formatDate(slot.date)}
                        </span>
                        <StatusBadge status={slot.status} />
                      </div>
                      <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
                        {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {slot.mode} • {formatCurrency(slot.consultationFee)}
                      </p>
                    </div>
                    {slot.status === "Available" && (
                      <button
                        type="button"
                        onClick={() => setSlotToDelete(slot)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete slot"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {!loading && tab === "queue" && (
        <div className="mt-6 space-y-4">
          {appointments.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-sm text-slate-500">
              No patient appointments in your queue yet.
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
                      {appt.patientName}
                    </h3>
                    <StatusBadge status={appt.status} />
                    <StatusBadge status={appt.paymentStatus} />
                  </div>
                  <p className="text-xs text-slate-500">
                    {formatDate(appt.date)} • {formatTime12h(appt.startTime)} •{" "}
                    {appt.mode} • {appt.patientEmail}
                  </p>
                  {appt.symptoms && (
                    <p className="mt-1 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      <strong>Symptoms:</strong> {appt.symptoms}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {(appt.status === "Pending" || appt.status === "Confirmed") && (
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(appt._id, "In-Progress")}
                      className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      Start Consultation
                    </button>
                  )}
                  {appt.status === "In-Progress" && (
                    <button
                      type="button"
                      onClick={() => updateAppointmentStatus(appt._id, "Completed")}
                      className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Mark Completed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRxAppt(appt);
                      setNotes(appt.consultationNotes || "");
                    }}
                    className="rounded-xl border border-teal-300 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-500/40 dark:text-teal-300"
                  >
                    Write Prescription
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {!loading && tab === "analytics" && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Revenue</p>
              <p className="mt-1 text-2xl font-extrabold text-teal-600 dark:text-teal-400">
                {formatCurrency(analytics?.totalRevenue || 0)}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Appointments</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                {analytics?.totalAppointments || 0}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Completed</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {analytics?.completedAppointments || 0}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Avg. Rating</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-500">
                {(analytics?.averageRating || 0).toFixed(1)} ★
              </p>
            </div>
          </div>

          <div className="surface-card rounded-3xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Monthly Consultation Volume & Revenue (MongoDB Aggregation)
            </h2>
            <div className="mt-4 h-72 w-full">
              {analytics?.monthlyVolume && analytics.monthlyVolume.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyVolume}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="appointments" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="revenue" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  Connect the backend aggregation endpoint (GET /api/analytics/operator) to visualize monthly metrics.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(slotToDelete)}
        title="Delete Time Slot?"
        description="This removes the open slot from the public booking calendar."
        confirmLabel="Delete Slot"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDeleteSlot}
        onCancel={() => setSlotToDelete(null)}
      />

      {rxAppt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleIssuePrescription}
            className="surface-card w-full max-w-lg space-y-4 rounded-3xl p-6 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Digital Prescription — {rxAppt.patientName}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Medicine name"
                value={medicine}
                onChange={(e) => setMedicine(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500mg)"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Frequency (e.g. Twice daily)"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 7 days)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <textarea
              rows={4}
              placeholder="Consultation notes and follow-up instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRxAppt(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingRx}
                className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
              >
                {savingRx ? "Saving..." : "Issue Prescription"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function OperatorDashboardPage() {
  return (
    <RouteGuard allowedRoles={["operator", "admin"]}>
      <OperatorDashboardInner />
    </RouteGuard>
  );
}
