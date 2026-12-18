"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  MapPin,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { getDamageLabel, StatusBadge } from "@/components/StatusBadge";
import type { ClientUser, ReportCounts, ReportItem } from "@/types";

const FILTER_TABS = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Pengecekan" },
  { key: "in_progress", label: "Perbaikan" },
  { key: "resolved", label: "Selesai" },
  { key: "rejected", label: "Ditolak" },
];

export default function StatusPage() {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [counts, setCounts] = useState<ReportCounts>({
    pending: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  });
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadReports = useCallback(async () => {
    setError("");
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());

    try {
      const res = await fetch(`/api/reports?${params.toString()}`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || "Gagal memuat data laporan.");
        return;
      }
      const json = await res.json();
      setReports(json.data ?? []);
      if (json.counts) setCounts(json.counts);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.user) setUser(json.user);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadReports();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadReports]);

  async function handleStatusChange(reportId: number, newStatus: string) {
    setBusyId(reportId);
    setError("");
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || "Gagal mengubah status laporan.");
        return;
      }
      await loadReports();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(reportId: number, ticketCode: string) {
    if (!window.confirm(`Yakin ingin menghapus laporan #${ticketCode}?`)) {
      return;
    }

    setBusyId(reportId);
    setError("");
    try {
      const res = await fetch(`/api/reports/${reportId}`, { method: "DELETE" });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.message || "Gagal menghapus laporan.");
        return;
      }
      await loadReports();
    } finally {
      setBusyId(null);
    }
  }

  const totalAll =
    counts.pending + counts.in_progress + counts.resolved + counts.rejected;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#021526]">
            Status Laporan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user?.role === "admin"
              ? "Mode Admin Dinas: Anda dapat memperbarui status penanganan seluruh laporan warga."
              : "Pantau perkembangan terbaru dari laporan kerusakan jalan yang Anda kirimkan."}
          </p>
        </div>

        <Link
          href="/reports/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021526] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#03346E]"
        >
          <Plus className="h-4 w-4" />
          Buat Laporan Baru
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter status">
          {FILTER_TABS.map((tab) => {
            const count =
              tab.key === "all"
                ? totalAll
                : counts[tab.key as keyof ReportCounts] ?? 0;
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#021526] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari tiket, jalan, atau kota..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Reports List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Memuat daftar laporan...
        </div>
      ) : reports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-semibold text-[#021526]">
            Belum ada laporan yang sesuai filter ini.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Kirim laporan baru atau ubah kata kunci pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <article
              key={report.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-[#03346E]">
                      #{report.ticketCode}
                    </span>
                    <span className="rounded-md bg-[#6EACDA]/20 px-2.5 py-0.5 text-xs font-semibold text-[#021526]">
                      {getDamageLabel(report.damageType)}
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#021526]">
                    {report.address}
                  </h2>
                </div>

                <StatusBadge status={report.status} />
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {report.description}
              </p>

              {report.imageUrl && (
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={report.imageUrl}
                    alt={`Foto laporan ${report.ticketCode}`}
                    className="max-h-56 w-full object-cover"
                  />
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {[report.subDistrict, report.district, report.city]
                      .filter((v) => v && v !== "-")
                      .join(", ") || report.city}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(report.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {user?.role === "admin" && (
                    <select
                      aria-label={`Ubah status ${report.ticketCode}`}
                      value={report.status}
                      disabled={busyId === report.id}
                      onChange={(e) =>
                        handleStatusChange(report.id, e.target.value)
                      }
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#021526]"
                    >
                      <option value="pending">Menunggu Pengecekan</option>
                      <option value="in_progress">Dalam Perbaikan</option>
                      <option value="resolved">Selesai</option>
                      <option value="rejected">Ditolak</option>
                    </select>
                  )}

                  <button
                    type="button"
                    disabled={busyId === report.id}
                    onClick={() => handleDelete(report.id, report.ticketCode)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
