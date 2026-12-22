"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  Mail,
  Stethoscope,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { getDashboardPath, isValidSafeUrl, validatePassword } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import type { UserRole } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { register, user } = useAuth();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState<Extract<UserRole, "user" | "operator">>("user");
  const [avatar, setAvatar] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  const hasMinLen = password.length >= 6;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwdError = validatePassword(password);
    if (pwdError) {
      toast.error(pwdError);
      return;
    }
    if (avatar.trim() && !isValidSafeUrl(avatar.trim())) {
      toast.error("Profile image URL must start with https:// or http://.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        avatar: avatar.trim() || undefined,
      });
      toast.success(`Account created! Welcome to CareSync, ${created.name}.`);
      router.push(getDashboardPath(created.role));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not complete registration."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl items-center px-3 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="surface-card grid w-full overflow-hidden rounded-3xl shadow-xl md:grid-cols-12">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-teal-700 via-cyan-700 to-sky-700 p-8 text-white md:col-span-5 md:flex">
          <Logo href="/" className="[&_span]:text-white" />
          <div>
            <h2 className="text-2xl font-extrabold leading-tight">
              Join thousands of patients & verified specialists.
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-teal-50">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                Guaranteed collision-free slot booking
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                AI-guided department recommendations
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                Instant SSLCommerz/Stripe receipts & PDF invoices
              </li>
            </ul>
          </div>
          <p className="text-xs text-teal-100/85">
            Specialists registering as Operators undergo admin license verification
            before public listing.
          </p>
        </div>

        <div className="p-5 sm:p-8 md:col-span-7 md:p-10">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Create your CareSync account
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Choose whether you are booking care or practicing as a specialist.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={
                  role === "user"
                    ? "flex items-center justify-center gap-2 rounded-xl border-2 border-teal-600 bg-teal-50 px-3 py-2.5 text-sm font-semibold text-teal-800 dark:bg-teal-500/15 dark:text-teal-300"
                    : "flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                }
              >
                <UserIcon className="h-4 w-4" />
                Patient
              </button>
              <button
                type="button"
                onClick={() => setRole("operator")}
                className={
                  role === "operator"
                    ? "flex items-center justify-center gap-2 rounded-xl border-2 border-teal-600 bg-teal-50 px-3 py-2.5 text-sm font-semibold text-teal-800 dark:bg-teal-500/15 dark:text-teal-300"
                    : "flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                }
              >
                <Stethoscope className="h-4 w-4" />
                Doctor / Operator
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === "operator" ? "Dr. Ayesha Rahman" : "Your full name"}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Profile Image URL (optional)
              </label>
              <div className="relative">
                <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-10 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                <span className={hasMinLen ? "text-emerald-600 font-semibold" : "text-slate-400"}>
                  • 6+ characters
                </span>
                <span className={hasUpper ? "text-emerald-600 font-semibold" : "text-slate-400"}>
                  • One uppercase
                </span>
                <span className={hasLower ? "text-emerald-600 font-semibold" : "text-slate-400"}>
                  • One lowercase
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gradient h-11 w-full rounded-xl text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-medium text-slate-400">OR</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          <GoogleSignInButton role={role} label="Sign up with Google" />

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
