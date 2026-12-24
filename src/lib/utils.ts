import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { UserRole } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "BDT"): string {
  if (currency === "BDT") {
    return `৳${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

const DOCTOR_PORTRAIT_MAP: Record<string, string> = {
  "sadia": "/images/doctors/dr-sadia.jpg",
  "nusrat": "/images/doctors/dr-nusrat.jpg",
  "farhana": "/images/doctors/dr-farhana.jpg",
  "mahmudul": "/images/doctors/dr-mahmudul.jpg",
  "tanvir": "/images/doctors/dr-tanvir.jpg",
  "rafiqul": "/images/doctors/dr-rafiqul.jpg",
  "cardiology": "/images/doctors/dr-farhana.jpg",
  "pediatrics": "/images/doctors/dr-nusrat.jpg",
  "neurology": "/images/doctors/dr-tanvir.jpg",
  "orthopedics": "/images/doctors/dr-mahmudul.jpg",
  "dermatology": "/images/doctors/dr-rafiqul.jpg",
  "general medicine": "/images/doctors/dr-sadia.jpg",
};

export function resolveDoctorAvatar(doctor?: {
  name?: string;
  department?: string;
  avatar?: string;
}): string {
  if (
    doctor?.avatar &&
    !doctor.avatar.includes("ui-avatars.com") &&
    (doctor.avatar.startsWith("http") || doctor.avatar.startsWith("/"))
  ) {
    return doctor.avatar;
  }
  const lowerName = (doctor?.name || "").toLowerCase();
  for (const key of Object.keys(DOCTOR_PORTRAIT_MAP)) {
    if (lowerName.includes(key)) {
      return DOCTOR_PORTRAIT_MAP[key];
    }
  }
  const lowerDept = (doctor?.department || "").toLowerCase();
  if (DOCTOR_PORTRAIT_MAP[lowerDept]) {
    return DOCTOR_PORTRAIT_MAP[lowerDept];
  }
  return "/images/doctors/dr-sadia.jpg";
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatTime12h(time24?: string): string {
  if (!time24 || !time24.includes(":")) return time24 || "—";
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function getDashboardPath(role?: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "operator":
      return "/dashboard/operator";
    default:
      return "/dashboard/patient";
  }
}

export function getRoleLabel(role?: UserRole): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "operator":
      return "Specialist";
    default:
      return "Patient";
  }
}

export function isValidSafeUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validatePassword(password: string): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must include at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must include at least one lowercase letter.";
  }
  return null;
}

export function formatQualifications(qualifications?: string | string[]): string {
  if (!qualifications) return "MBBS";
  if (Array.isArray(qualifications)) {
    const cleaned = qualifications.map((q) => q.trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned.join(", ") : "MBBS";
  }
  return qualifications.trim() || "MBBS";
}

export function isDraftRegistrationNumber(registrationNumber?: string): boolean {
  if (!registrationNumber) return true;
  return registrationNumber.trim().toUpperCase().startsWith("PENDING-");
}

export function getInitials(name?: string): string {
  if (!name) return "CS";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "Confirmed":
    case "Paid":
    case "Completed":
    case "verified":
    case "Available":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30";
    case "Pending":
    case "pending":
    case "Reserved":
    case "Unpaid":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30";
    case "In-Progress":
    case "Online":
      return "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30";
    case "Cancelled":
    case "Failed":
    case "rejected":
    case "suspended":
    case "Blocked":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}
