"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Doctor, PaginatedResponse } from "@/types";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { DEPARTMENTS, POPULAR_CITIES } from "@/data/site-content";

function DoctorsCatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [department, setDepartment] = React.useState(
    searchParams.get("department") || ""
  );
  const [location, setLocation] = React.useState(searchParams.get("location") || "");
  const [minFee, setMinFee] = React.useState(searchParams.get("minFee") || "");
  const [maxFee, setMaxFee] = React.useState(searchParams.get("maxFee") || "");
  const [sort, setSort] = React.useState(
    searchParams.get("sort") || "rating_desc"
  );
  const [page, setPage] = React.useState(Number(searchParams.get("page") || 1));

  const [doctors, setDoctors] = React.useState<Doctor[]>([]);
  const [total, setTotal] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const limit = 9;

  const fetchDoctors = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (department) params.set("department", department);
    if (location) params.set("location", location);
    if (minFee) params.set("minFee", minFee);
    if (maxFee) params.set("maxFee", maxFee);
    if (sort) params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(limit));

    try {
      const data = await apiRequest<PaginatedResponse<Doctor> | Doctor[]>(
        `/doctors?${params.toString()}`,
        { auth: false }
      );
      if (Array.isArray(data)) {
        setDoctors(data);
        setTotal(data.length);
        setTotalPages(1);
      } else {
        setDoctors(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load specialists right now."
      );
    } finally {
      setLoading(false);
    }
  }, [search, department, location, minFee, maxFee, sort, page]);

  React.useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setDepartment(searchParams.get("department") || "");
    setLocation(searchParams.get("location") || "");
    setMinFee(searchParams.get("minFee") || "");
    setMaxFee(searchParams.get("maxFee") || "");
    setSort(searchParams.get("sort") || "rating_desc");
    setPage(Number(searchParams.get("page") || 1));
  }, [searchParams]);

  React.useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (department) params.set("department", department);
    if (location) params.set("location", location);
    if (minFee) params.set("minFee", minFee);
    if (maxFee) params.set("maxFee", maxFee);
    if (sort && sort !== "rating_desc") params.set("sort", sort);
    router.replace(`/doctors${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const resetFilters = () => {
    setSearch("");
    setDepartment("");
    setLocation("");
    setMinFee("");
    setMaxFee("");
    setSort("rating_desc");
    setPage(1);
    router.replace("/doctors");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400">
            Specialist Directory
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Find Verified Specialists
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Compound filtering by department, city, consultation fee, and rating
            powered by server-side pagination.
          </p>
        </div>

        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {loading ? "Searching directory..." : `${total} specialist(s) found`}
        </p>
      </div>

      <form
        onSubmit={applyFilters}
        className="surface-card mt-8 rounded-3xl p-5 shadow-sm"
      >
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
            Filter & Sort Specialists
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600"
          >
            <X className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, condition, clinic..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition focus:border-teal-500 focus:bg-white dark:focus:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by department"
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept.name} value={dept.name}>
                {dept.name}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by location"
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">All Locations</option>
            {POPULAR_CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minFee}
              onChange={(e) => setMinFee(e.target.value)}
              placeholder="Min ৳"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="number"
              min={0}
              value={maxFee}
              onChange={(e) => setMaxFee(e.target.value)}
              placeholder="Max ৳"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm outline-none focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort specialists"
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-teal-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="rating_desc">Top Rated</option>
            <option value="fee_asc">Fee: Low to High</option>
            <option value="fee_desc">Fee: High to Low</option>
            <option value="experience_desc">Most Experienced</option>
          </select>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
          >
            <Filter className="h-4 w-4" />
            Apply Filters
          </button>
        </div>
      </form>

      {loading && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="surface-card h-64 animate-pulse rounded-2xl p-5"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="surface-card mt-8 rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
            {error}
          </p>
          <button
            type="button"
            onClick={fetchDoctors}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && doctors.length === 0 && (
        <div className="surface-card mt-8 rounded-2xl p-12 text-center">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            No specialists match those filters
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your fee range or switching to a broader department.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {!loading && !error && doctors.length > 0 && (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading specialist catalog...
        </div>
      }
    >
      <DoctorsCatalogInner />
    </Suspense>
  );
}
