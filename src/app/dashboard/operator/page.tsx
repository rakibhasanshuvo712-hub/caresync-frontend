"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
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
  AlertCircle,
  BarChart3,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/ui/route-guard";
import { StatusBadge } from "@/components/ui/status-badge";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useAuth } from "@/components/providers/auth-provider";
import { apiRequest } from "@/lib/api";
import { DEPARTMENTS, POPULAR_CITIES } from "@/data/site-content";
import type {
  Appointment,
  AppointmentStatus,
  ConsultationMode,
  Doctor,
  OperatorAnalytics,
  TimeSlot,
} from "@/types";
import {
  cn,
  formatCurrency,
  formatDate,
  formatQualifications,
  formatTime12h,
  isDraftRegistrationNumber,
  isValidSafeUrl,
} from "@/lib/utils";

type Tab = "application" | "slots" | "queue" | "analytics";
const VALID_TABS: Tab[] = ["application", "slots", "queue", "analytics"];

type ApplicationState =
  | "error"
  | "not_submitted"
  | "draft"
  | "pending"
  | "verified"
  | "rejected"
  | "suspended";

function OperatorDashboardInner() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const [tab, setTab] = React.useState<Tab>("application");
  const [doctorProfile, setDoctorProfile] = React.useState<Doctor | null>(null);
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [loadWarnings, setLoadWarnings] = React.useState<string[]>([]);
  const [slots, setSlots] = React.useState<TimeSlot[]>([]);
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [analytics, setAnalytics] = React.useState<OperatorAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [hasInitializedTab, setHasInitializedTab] = React.useState(false);

  // Doctor application form state
  const [appDepartment, setAppDepartment] = React.useState("General Medicine");
  const [appSpecialty, setAppSpecialty] = React.useState("");
  const [appQualifications, setAppQualifications] = React.useState("MBBS");
  const [appRegNo, setAppRegNo] = React.useState("");
  const [appExpYears, setAppExpYears] = React.useState("2");
  const [appClinicName, setAppClinicName] = React.useState("");
  const [appLocation, setAppLocation] = React.useState("Dhaka");
  const [appFee, setAppFee] = React.useState("1000");
  const [appBio, setAppBio] = React.useState("");
  const [appLicenseUrl, setAppLicenseUrl] = React.useState("");
  const [appModes, setAppModes] = React.useState<ConsultationMode[]>([
    "In-Person",
    "Online",
  ]);
  const [savingApp, setSavingApp] = React.useState(false);

  // Create slot form
  const [date, setDate] = React.useState("");
  const [startTime, setStartTime] = React.useState("09:00");
  const [endTime, setEndTime] = React.useState("09:30");
  const [consultationFee, setConsultationFee] = React.useState("1000");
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

  const isVerifiedDoctor =
    user?.role === "admin" ||
    Boolean(
      doctorProfile?.isVerified &&
        doctorProfile?.verificationStatus === "verified"
    );

  const loadData = React.useCallback(async () => {
    setLoading(true);
    setProfileError(null);
    setLoadWarnings([]);
    const warnings: string[] = [];

    try {
      const [profileRes, slotsRes, queueRes, analyticsRes] =
        await Promise.allSettled([
          apiRequest<{ doctor: Doctor | null }>("/doctors/me"),
          apiRequest<{ slots: TimeSlot[] } | TimeSlot[]>("/slots/my"),
          apiRequest<{ appointments: Appointment[] } | Appointment[]>(
            "/appointments/operator"
          ),
          apiRequest<OperatorAnalytics>("/analytics/operator"),
        ]);

      let loadedDoc: Doctor | null = null;
      if (profileRes.status === "fulfilled") {
        loadedDoc = profileRes.value.doctor || null;
        setDoctorProfile(loadedDoc);
        if (loadedDoc) {
          setAppDepartment(loadedDoc.department || "General Medicine");
          setAppSpecialty(
            isDraftRegistrationNumber(loadedDoc.registrationNumber) &&
              loadedDoc.specialty === "Medical Specialist"
              ? ""
              : loadedDoc.specialty || ""
          );
          setAppQualifications(formatQualifications(loadedDoc.qualifications));
          setAppRegNo(
            isDraftRegistrationNumber(loadedDoc.registrationNumber)
              ? ""
              : loadedDoc.registrationNumber || ""
          );
          setAppExpYears(String(loadedDoc.experienceYears ?? 1));
          setAppClinicName(
            isDraftRegistrationNumber(loadedDoc.registrationNumber) &&
              loadedDoc.clinicName === "CareSync Partner Clinic"
              ? ""
              : loadedDoc.clinicName || ""
          );
          setAppLocation(loadedDoc.location || "Dhaka");
          setAppFee(String(loadedDoc.consultationFee ?? 1000));
          setConsultationFee(String(loadedDoc.consultationFee ?? 1000));
          setAppBio(loadedDoc.bio || "");
          setAppLicenseUrl(loadedDoc.licenseDocumentUrl || "");
          if (
            Array.isArray(loadedDoc.consultationModes) &&
            loadedDoc.consultationModes.length > 0
          ) {
            setAppModes(loadedDoc.consultationModes);
          }
        }
      } else {
        setDoctorProfile(null);
        const msg =
          profileRes.reason instanceof Error
            ? profileRes.reason.message
            : "Unable to load your doctor application status.";
        setProfileError(msg);
      }

      if (!hasInitializedTab) {
        const requestedTab = searchParams.get("tab") as Tab | null;
        if (requestedTab && VALID_TABS.includes(requestedTab)) {
          setTab(requestedTab);
        } else {
          const verified =
            user?.role === "admin" ||
            Boolean(
              loadedDoc?.isVerified &&
                loadedDoc?.verificationStatus === "verified"
            );
          setTab(verified ? "slots" : "application");
        }
        setHasInitializedTab(true);
      }

      if (slotsRes.status === "fulfilled") {
        setSlots(
          Array.isArray(slotsRes.value)
            ? slotsRes.value
            : slotsRes.value.slots || []
        );
      } else {
        warnings.push("Could not load published time slots.");
      }
      if (queueRes.status === "fulfilled") {
        setAppointments(
          Array.isArray(queueRes.value)
            ? queueRes.value
            : queueRes.value.appointments || []
        );
      } else {
        warnings.push("Could not load patient appointments.");
      }
      if (analyticsRes.status === "fulfilled") {
        setAnalytics(analyticsRes.value);
      } else {
        warnings.push("Could not load consultation analytics.");
      }
      setLoadWarnings(warnings);
    } finally {
      setLoading(false);
    }
  }, [hasInitializedTab, searchParams, user?.role]);

  React.useEffect(() => {
    const requestedTab = searchParams.get("tab") as Tab | null;
    if (requestedTab && VALID_TABS.includes(requestedTab)) {
      setTab(requestedTab);
    }
  }, [searchParams]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAppMode = (value: ConsultationMode) => {
    setAppModes((prev) =>
      prev.includes(value)
        ? prev.length > 1
          ? prev.filter((m) => m !== value)
          : prev
        : [...prev, value]
    );
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appSpecialty.trim() || !appRegNo.trim() || !appClinicName.trim()) {
      toast.error(
        "Specialty, BMDC/Medical Registration Number, and Clinic Name are required."
      );
      return;
    }
    if (isDraftRegistrationNumber(appRegNo)) {
      toast.error(
        "Please enter your actual BMDC / medical registration number."
      );
      return;
    }
    if (appLicenseUrl.trim() && !isValidSafeUrl(appLicenseUrl.trim())) {
      toast.error("License document URL must start with https:// or http://.");
      return;
    }

    setSavingApp(true);
    try {
      const res = await apiRequest<{ doctor: Doctor; message?: string }>(
        "/doctors/me",
        {
          method: "PUT",
          body: JSON.stringify({
            department: appDepartment,
            specialty: appSpecialty.trim(),
            qualifications: appQualifications
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            registrationNumber: appRegNo.trim(),
            experienceYears: Number(appExpYears) || 1,
            clinicName: appClinicName.trim(),
            location: appLocation.trim(),
            consultationFee: Number(appFee) || 1000,
            bio: appBio.trim(),
            licenseDocumentUrl: appLicenseUrl.trim(),
            consultationModes: appModes,
          }),
        }
      );
      setDoctorProfile(res.doctor);
      toast.success(
        res.message || "Doctor application submitted for admin review."
      );
      loadData();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not submit doctor application."
      );
    } finally {
      setSavingApp(false);
    }
  };

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerifiedDoctor) {
      toast.error(
        "Your application must be approved by an admin before publishing slots."
      );
      setTab("application");
      return;
    }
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
      toast.success("Time slot published! Patients can now book this slot.");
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
      const payload: {
        consultationNotes: string;
        prescription?: {
          medicine: string;
          dosage: string;
          frequency: string;
          duration: string;
        }[];
      } = {
        consultationNotes: notes.trim(),
      };
      if (medicine.trim()) {
        payload.prescription = [
          ...(rxAppt.prescription || []),
          {
            medicine: medicine.trim(),
            dosage: dosage.trim() || "As directed",
            frequency: frequency.trim() || "Once daily",
            duration: duration.trim() || "7 days",
          },
        ];
      }
      await apiRequest(`/appointments/${rxAppt._id}/notes`, {
        method: "PATCH",
        body: JSON.stringify(payload),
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

  const applicationState: ApplicationState = profileError
    ? "error"
    : !doctorProfile
      ? "not_submitted"
      : doctorProfile.isVerified &&
          doctorProfile.verificationStatus === "verified"
        ? "verified"
        : doctorProfile.verificationStatus === "rejected"
          ? "rejected"
          : doctorProfile.verificationStatus === "suspended"
            ? "suspended"
            : isDraftRegistrationNumber(doctorProfile.registrationNumber)
              ? "draft"
              : "pending";

  const statusBadgeLabel =
    applicationState === "not_submitted"
      ? "Not Submitted"
      : applicationState === "draft"
        ? "Incomplete Draft"
        : applicationState === "error"
          ? "Unavailable"
          : applicationState;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Specialist / Doctor Portal
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {user?.name}
            </h1>
            {!loading && applicationState !== "error" && (
              <StatusBadge status={statusBadgeLabel} />
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Submit your doctor verification request, publish your time schedule
            once approved, and manage all booked patients.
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

      {/* Live Verification Status Banner */}
      {!loading && loadWarnings.length > 0 && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {loadWarnings.join(" ")}
        </div>
      )}

      {!loading && user?.role !== "admin" && (
        <div className="mt-6">
          {applicationState === "error" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-3.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>
                  <strong>Could not load application status.</strong>{" "}
                  {profileError}
                </span>
              </div>
              <button
                type="button"
                onClick={loadData}
                className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Retry
              </button>
            </div>
          ) : applicationState === "verified" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 px-5 py-3.5 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>
                  <strong>Approved & Live!</strong> Your profile appears on the
                  CareSync homepage and directory. Publish time slots below so
                  patients can book you.
                </span>
              </div>
            </div>
          ) : applicationState === "rejected" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-3.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <div className="flex items-center gap-2.5">
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>
                  <strong>Application Denied.</strong>{" "}
                  {doctorProfile?.rejectionReason
                    ? `Reason: ${doctorProfile.rejectionReason} `
                    : ""}
                  Please review and update your credentials below, then
                  re-submit for admin review.
                </span>
              </div>
            </div>
          ) : applicationState === "suspended" ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-3.5 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <Lock className="h-5 w-5 shrink-0" />
              <span>
                <strong>Profile Suspended.</strong> Your specialist listing is
                hidden and slot creation is locked. Please contact CareSync
                support for assistance.
              </span>
            </div>
          ) : applicationState === "not_submitted" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/90 px-5 py-3.5 text-sm text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>
                  <strong>Application Not Submitted Yet.</strong> Complete and
                  submit the Doctor Request Form below to send your credentials
                  to the admin for approval.
                </span>
              </div>
            </div>
          ) : applicationState === "draft" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/90 px-5 py-3.5 text-sm text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
              <div className="flex items-center gap-2.5">
                <FileCheck2 className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>
                  <strong>Incomplete Application Draft.</strong> You have not
                  submitted a valid BMDC / medical registration number yet. Fill
                  out the form below and click Submit to notify the admin.
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3.5 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <div className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Request Pending Admin Review.</strong> Your
                  application (Reg:{" "}
                  <span className="font-mono font-semibold">
                    {doctorProfile?.registrationNumber}
                  </span>
                  ) has been submitted. Once the admin approves it, your Time
                  Schedule form will unlock automatically.
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-7 flex flex-nowrap gap-2 overflow-x-auto border-b border-slate-200 pb-3 sm:flex-wrap dark:border-slate-800">
        {(
          [
            {
              id: "application",
              label: isVerifiedDoctor ? "Doctor Profile" : "Doctor Request Form",
              icon: FileCheck2,
            },
            {
              id: "slots",
              label: isVerifiedDoctor
                ? "Time Schedule & Slots"
                : "Time Schedule (Locked)",
              icon: isVerifiedDoctor ? CalendarPlus : Lock,
            },
            {
              id: "queue",
              label: `My Patients (${appointments.length})`,
              icon: ClipboardList,
            },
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
                  ? "btn-gradient text-white"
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
          Loading doctor workspace...
        </div>
      )}

      {/* TAB 1: DOCTOR REQUEST / APPLICATION FORM */}
      {!loading && tab === "application" && (
        <form
          onSubmit={handleSubmitApplication}
          className="surface-card mt-6 max-w-4xl space-y-5 rounded-3xl p-6 sm:p-8"
        >
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {isVerifiedDoctor
                ? "Update Your Public Doctor Profile"
                : "Submit Request to Become a Verified Doctor"}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Admin reviews your BMDC/medical registration number, clinic
              affiliation, and specialty before granting schedule access and
              listing you on the CareSync homepage.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Department *
              </label>
              <select
                value={appDepartment}
                onChange={(e) => setAppDepartment(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.slug} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Specialty / Title *
              </label>
              <input
                type="text"
                required
                value={appSpecialty}
                onChange={(e) => setAppSpecialty(e.target.value)}
                placeholder="e.g. Interventional Cardiologist"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Medical Registration / BMDC No. *
              </label>
              <input
                type="text"
                required
                value={appRegNo}
                onChange={(e) => setAppRegNo(e.target.value)}
                placeholder="e.g. BMDC-A-65432"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Qualifications (comma-separated) *
              </label>
              <input
                type="text"
                required
                value={appQualifications}
                onChange={(e) => setAppQualifications(e.target.value)}
                placeholder="e.g. MBBS, FCPS (Medicine), MD"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Hospital / Clinic Name *
              </label>
              <input
                type="text"
                required
                value={appClinicName}
                onChange={(e) => setAppClinicName(e.target.value)}
                placeholder="e.g. Square Heart Institute"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                City / Location *
              </label>
              <input
                type="text"
                list="caresync-cities"
                required
                value={appLocation}
                onChange={(e) => setAppLocation(e.target.value)}
                placeholder="Dhaka"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <datalist id="caresync-cities">
                {POPULAR_CITIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Years of Experience *
              </label>
              <input
                type="number"
                min={0}
                max={80}
                required
                value={appExpYears}
                onChange={(e) => setAppExpYears(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Consultation Fee (৳ BDT) *
              </label>
              <input
                type="number"
                min={50}
                required
                value={appFee}
                onChange={(e) => setAppFee(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Consultation Modes
            </label>
            <div className="flex gap-3">
              {(["Online", "In-Person"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleAppMode(m)}
                  className={cn(
                    "rounded-xl border px-4 py-2 text-xs font-semibold transition",
                    appModes.includes(m)
                      ? "border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
                      : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              License / Certificate Document URL (optional)
            </label>
            <input
              type="url"
              value={appLicenseUrl}
              onChange={(e) => setAppLicenseUrl(e.target.value)}
              placeholder="https://i.ibb.co/..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Professional Bio
            </label>
            <textarea
              rows={3}
              value={appBio}
              onChange={(e) => setAppBio(e.target.value)}
              placeholder="Briefly describe your clinical focus and patient care experience..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={
              savingApp ||
              (applicationState === "suspended" && user?.role !== "admin")
            }
            className="btn-gradient inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold text-white disabled:opacity-60"
          >
            <FileCheck2 className="h-4 w-4" />
            {savingApp
              ? "Submitting..."
              : applicationState === "suspended" && user?.role !== "admin"
                ? "Profile Suspended"
                : isVerifiedDoctor
                  ? "Save Profile Changes"
                  : applicationState === "rejected"
                    ? "Re-submit Application for Review"
                    : applicationState === "pending"
                      ? "Update Pending Application"
                      : "Submit Doctor Application"}
          </button>
        </form>
      )}

      {/* TAB 2: TIME SCHEDULE & SLOTS (GATED UNTIL ADMIN APPROVAL) */}
      {!loading && tab === "slots" && (
        <>
          {!isVerifiedDoctor ? (
            <div className="surface-card mt-6 flex flex-col items-center justify-center rounded-3xl p-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-600 dark:bg-teal-500/20 dark:text-teal-300">
                <Lock className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                Time Schedule Unlocks After Admin Approval
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Submit your doctor request form first. Once the admin reviews and
                approves your credentials, you can publish consultation slots and
                appear on the homepage.
              </p>
              <button
                type="button"
                onClick={() => setTab("application")}
                className="btn-gradient mt-6 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
              >
                Open Doctor Request Form
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateSlot}
                className="surface-card space-y-4 rounded-3xl p-6 lg:col-span-4"
              >
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Create Consultation Slot
                </h2>
                <p className="text-xs text-slate-500">
                  Doctor ID, name, and clinic affiliation are automatically
                  injected from your approved session.
                </p>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Start
                    </label>
                    <input
                      type="time"
                      required
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">End</label>
                    <input
                      type="time"
                      required
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Fee (৳ BDT)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">
                      Mode
                    </label>
                    <select
                      value={mode}
                      onChange={(e) =>
                        setMode(e.target.value as ConsultationMode)
                      }
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      <option value="Online">Online</option>
                      <option value="In-Person">In-Person</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creatingSlot}
                  className="btn-gradient inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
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
                    No slots created yet. Use the form on the left to open your
                    schedule.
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
                            {formatTime12h(slot.startTime)} –{" "}
                            {formatTime12h(slot.endTime)}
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
        </>
      )}

      {/* TAB 3: MY PATIENTS QUEUE */}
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
                  {(appt.status === "Pending" ||
                    appt.status === "Confirmed") && (
                    <button
                      type="button"
                      onClick={() =>
                        updateAppointmentStatus(appt._id, "In-Progress")
                      }
                      className="rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      Start Consultation
                    </button>
                  )}
                  {appt.status === "In-Progress" && (
                    <button
                      type="button"
                      onClick={() =>
                        updateAppointmentStatus(appt._id, "Completed")
                      }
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

      {/* TAB 4: ANALYTICS */}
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
              Monthly Consultation Volume & Revenue
            </h2>
            <div className="mt-4 h-72 w-full">
              {analytics?.monthlyVolume && analytics.monthlyVolume.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.monthlyVolume}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar
                      dataKey="appointments"
                      fill="#4f46e5"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#0284c7"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-500">
                  No consultation analytics yet.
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
            {rxAppt.prescription && rxAppt.prescription.length > 0 && (
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <p className="font-semibold text-slate-800 dark:text-white">
                  Existing Prescription Items ({rxAppt.prescription.length}):
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {rxAppt.prescription.map((item, idx) => (
                    <li key={`${item.medicine}-${idx}`}>
                      {item.medicine} — {item.dosage}, {item.frequency} (
                      {item.duration})
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Medicine name"
                value={medicine}
                onChange={(e) => setMedicine(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                placeholder="Dosage (e.g. 500mg)"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                placeholder="Frequency (e.g. Twice daily)"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 7 days)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <textarea
              rows={4}
              placeholder="Consultation notes and follow-up instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                className="btn-gradient rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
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
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center text-sm text-slate-500">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-teal-600" />
            Loading doctor workspace...
          </div>
        }
      >
        <OperatorDashboardInner />
      </Suspense>
    </RouteGuard>
  );
}
