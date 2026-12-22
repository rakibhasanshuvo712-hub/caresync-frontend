import Link from "next/link";
import { Globe, Mail, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";

function XBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInBrandIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 opacity-70" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo />
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Next-generation telehealth and specialist care booking ecosystem connecting
              patients with verified doctors, clinics, and diagnostic centers.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CareSync on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white dark:border-slate-700 dark:text-slate-300 dark:hover:border-white dark:hover:bg-white dark:hover:text-slate-900"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CareSync on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-sky-600 hover:bg-sky-600 hover:text-white dark:border-slate-700 dark:text-slate-300"
              >
                <LinkedInBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="https://caresync-frontend-rho.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CareSync website"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:text-slate-300"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/doctors" className="transition hover:text-indigo-600">
                  Find Specialists
                </Link>
              </li>
              <li>
                <Link href="/ai-assistant" className="transition hover:text-indigo-600">
                  AI Health Assistant
                </Link>
              </li>
              <li>
                <Link href="/#departments" className="transition hover:text-indigo-600">
                  Clinics & Departments
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-indigo-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-indigo-600">
                  Contact & Emergency Help
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/dashboard/patient" className="transition hover:text-indigo-600">
                  Patient Dashboard
                </Link>
              </li>
              <li>
                <Link href="/dashboard/operator" className="transition hover:text-indigo-600">
                  Specialist / Clinic Portal
                </Link>
              </li>
              <li>
                <Link href="/dashboard/admin" className="transition hover:text-indigo-600">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-indigo-600">
                  Join as a Specialist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Care Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>+880 1700-884422</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>support@caresync.health</span>
              </li>
              <li className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <strong>Medical Emergency?</strong> Call 999 / 112 immediately or visit the
                nearest emergency department.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <p>
              <strong>Health Disclaimer:</strong> CareSync facilitates appointment scheduling
              with independent verified specialists and provides AI-assisted triage guidance
              for informational purposes only. AI recommendations do not constitute a medical
              diagnosis or replace in-person professional medical advice, diagnosis, or
              treatment.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
          <p>© {new Date().getFullYear()} CareSync Health. All rights reserved.</p>
          <p>Built with verified clinical transparency & encrypted care workflows.</p>
        </div>
      </div>
    </footer>
  );
}
