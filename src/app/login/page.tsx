"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { getDashboardPath } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";

export default function LoginPage() {
  const router = useRouter();
  const { login, user } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (user) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedIn = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedIn.name}!`);
      router.push(getDashboardPath(loggedIn.role));
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Invalid email or password."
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
              Your complete care timeline in one secure portal.
            </h2>
            <p className="mt-3 text-sm text-teal-100">
              Manage appointments, access digital prescriptions, review payment
              receipts, or run your clinic schedule seamlessly.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/10 p-3 text-xs text-teal-50 backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Protected with JWT role-based authentication & encrypted sessions.
          </div>
        </div>

        <div className="p-5 sm:p-8 md:col-span-7 md:p-10">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Sign in to CareSync
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enter your credentials to access your role-specific dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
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
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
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
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gradient h-11 w-full rounded-xl text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-medium text-slate-400">OR</span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          <GoogleSignInButton />

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            New to CareSync?{" "}
            <Link
              href="/register"
              className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
