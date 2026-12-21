import Link from "next/link";
import {
  ArrowUpRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { DEPARTMENTS, type DepartmentMeta } from "@/data/site-content";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<DepartmentMeta["iconName"], React.ComponentType<{ className?: string }>> = {
  HeartPulse,
  Brain,
  Baby,
  Sparkles,
  Bone,
  Stethoscope,
};

export function DepartmentsSection() {
  return (
    <section
      id="departments"
      className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Clinics & Specialties
          </p>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Browse by Department
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Select a medical department to jump straight to verified specialists and
            available consultation slots.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((dept) => {
            const Icon = ICON_MAP[dept.iconName];
            return (
              <Link
                key={dept.slug}
                href={`/doctors?department=${encodeURIComponent(dept.name)}`}
                className="surface-card group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition hover:-translate-y-1 hover:border-teal-400 hover:shadow-lg dark:hover:border-teal-500/50"
              >
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-500 opacity-70 transition group-hover:opacity-100" />
                <div className="flex items-start justify-between">
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-2xl",
                      dept.colorClass
                    )}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600" />
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {dept.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {dept.description}
                </p>

                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {dept.commonConditions.map((condition) => (
                    <span
                      key={condition}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {condition}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
