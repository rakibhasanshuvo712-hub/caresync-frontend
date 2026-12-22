import {
  Award,
  Building2,
  CheckCircle2,
  HeartHandshake,
  ShieldCheck,
  Target,
} from "lucide-react";
import Link from "next/link";
import {
  ADVISORY_TEAM,
  CLINICAL_STANDARDS,
  PARTNER_CENTERS,
} from "@/data/site-content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about CareSync's clinical mission, advisory board, partner medical centers, and verification standards.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
      <section className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          About CareSync Health
        </p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          Building Trustworthy Digital Access to Specialist Medicine
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          CareSync resolves fragmented healthcare scheduling by uniting verified
          specialists, partner clinics, AI-assisted department triage, collision-free
          booking slots, and transparent payment verification inside one calm,
          role-based ecosystem.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="surface-card rounded-3xl p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Target className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Our Mission
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            To eliminate uncertainty when seeking specialist care by providing every
            patient with verified credentials, guaranteed appointment slots, upfront
            pricing, and organized post-visit digital records.
          </p>
        </div>

        <div className="surface-card rounded-3xl p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">
            <HeartHandshake className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Our Vision
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            A connected healthcare network where patients reach the right specialist
            faster—online or in clinic—supported by ethical, human-in-the-loop AI
            guidance and seamless clinic operations.
          </p>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Award className="h-5 w-5" />
          <p className="text-xs font-bold uppercase tracking-widest">
            Medical Leadership
          </p>
        </div>
        <h2 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
          Healthcare Advisory Team
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {ADVISORY_TEAM.map((member) => (
            <div key={member.name} className="surface-card rounded-2xl p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-600 text-sm font-bold text-white">
                {member.name
                  .replace(/^Dr\.\s*/, "")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join("")}
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                {member.name}
              </h3>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {member.role}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {member.specialty}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {member.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Building2 className="h-5 w-5" />
          <p className="text-xs font-bold uppercase tracking-widest">
            Hospital & Diagnostic Network
          </p>
        </div>
        <h2 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
          Partner Medical Centers
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PARTNER_CENTERS.map((center) => (
            <div key={center.name} className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {center.name}
                </h3>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                  {center.city}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {center.departments}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-indigo-200 bg-indigo-50/70 p-8 dark:border-indigo-500/30 dark:bg-indigo-500/10">
        <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
          <ShieldCheck className="h-5 w-5" />
          <p className="text-xs font-bold uppercase tracking-widest">
            Quality & Safety
          </p>
        </div>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          Core Clinical Standards
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {CLINICAL_STANDARDS.map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/doctors"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Find Verified Specialists
          </Link>
          <Link
            href="/contact"
            className="rounded-xl border border-indigo-300 bg-white px-5 py-2.5 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-50 dark:border-indigo-500/40 dark:bg-slate-900 dark:text-indigo-300"
          >
            Contact Support Desk
          </Link>
        </div>
      </section>
    </div>
  );
}
