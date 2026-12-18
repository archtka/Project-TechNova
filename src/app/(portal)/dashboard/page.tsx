"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Megaphone,
  Send,
  Wrench,
} from "lucide-react";
import type { ReportCounts } from "@/types";

const ANNOUNCEMENTS = [
  {
    text: "Ruas Jalan Soekarno Hatta segmen timur sedang dalam tahap penambalan dan pengaspalan berkala.",
    source: "Dinas PU Kota Bandung",
    date: "10 Desember 2026",
  },
  {
    text: "Proyek perbaikan drainase dan pelebaran bahu jalan kawasan Senayan selesai lebih cepat dari jadwal.",
    source: "Pemerintah Provinsi DKI Jakarta",
    date: "12 Desember 2026",
  },
  {
    text: "Pengaspalan ulang jalur protokol Raya Darmo dijadwalkan berlangsung pada malam hari agar tidak macet.",
    source: "Pemerintah Kota Surabaya",
    date: "15 Desember 2026",
  },
];

export default function DashboardPage() {
  const [counts, setCounts] = useState<ReportCounts>({
    pending: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  });
  const [total, setTotal] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  const [reporterName, setReporterName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [damageType, setDamageType] = useState("lubang");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadSummary = useCallback(async () => {
    try {
      const [reportsRes, meRes] = await Promise.all([
        fetch("/api/reports"),
        fetch("/api/auth/me"),
      ]);
      if (reportsRes.ok) {
        const json = await reportsRes.json();
        setCounts(json.counts);
        setTotal(json.total);
      }
      if (meRes.ok) {
        const meJson = await meRes.json();
        setReporterName((prev) => prev || meJson.user?.name || "");
      }
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  async function handleQuickComplaint(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterName,
          address,
          city: city || "-",
          district: "-",
          subDistrict: "-",
          damageType,
          description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstErr = data.errors ? Object.values(data.errors)[0] : null;
        setError(
          (typeof firstErr === "string" && firstErr) ||
            data.message ||
            "Gagal mengirim keluhan."
        );
        return;
      }

      setSuccessMessage(data.message || "Keluhan berhasil dikirim!");
      setAddress("");
      setCity("");
      setDescription("");
      await loadSummary();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#021526] sm:text-3xl">
            Sampaikan Keluhanmu
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ringkasan laporan kerusakan jalan Anda dan formulir pengaduan cepat.
          </p>
        </div>
        <Link
          href="/reports/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021526] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#03346E]"
        >
          Form Lengkap + Foto
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Summary Cards */}
      <section aria-label="Ringkasan status laporan" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Total Laporan</span>
            <FileText className="h-4 w-4 text-[#03346E]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#021526]">
            {loadingStats ? "…" : total}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-xs">
          <div className="flex items-center justify-between text-amber-800">
            <span className="text-xs font-semibold uppercase">Pengecekan</span>
            <Clock className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-amber-900">
            {loadingStats ? "…" : counts.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 shadow-xs">
          <div className="flex items-center justify-between text-sky-800">
            <span className="text-xs font-semibold uppercase">Perbaikan</span>
            <Wrench className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-sky-900">
            {loadingStats ? "…" : counts.in_progress}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-xs">
          <div className="flex items-center justify-between text-emerald-800">
            <span className="text-xs font-semibold uppercase">Selesai</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-emerald-900">
            {loadingStats ? "…" : counts.resolved}
          </p>
        </div>
      </section>

      {/* Quick Complaint Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
        <h2 className="text-lg font-bold text-[#021526]">
          Formulir Keluhan Cepat
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Kirim laporan singkat secara cepat. Untuk melampirkan foto dan detail
          kelurahan/kecamatan, gunakan halaman{" "}
          <Link href="/reports/new" className="font-semibold text-[#03346E] underline">
            Buat Laporan Lengkap
          </Link>
          .
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800"
          >
            <span className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {successMessage}
            </span>
            <Link href="/status" className="font-bold underline">
              Lihat di Status Laporan →
            </Link>
          </div>
        )}

        <form onSubmit={handleQuickComplaint} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="quick-name" className="block text-sm font-semibold text-[#021526]">
              Nama Pelapor
            </label>
            <input
              id="quick-name"
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="quick-type" className="block text-sm font-semibold text-[#021526]">
              Jenis Kerusakan
            </label>
            <select
              id="quick-type"
              value={damageType}
              onChange={(e) => setDamageType(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            >
              <option value="lubang">Jalan Berlubang</option>
              <option value="retak">Jalan Retak</option>
              <option value="amblas">Jalan Amblas</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label htmlFor="quick-address" className="block text-sm font-semibold text-[#021526]">
              Lokasi / Nama Jalan
            </label>
            <input
              id="quick-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Contoh: Jl. Ahmad Yani depan halte"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="quick-city" className="block text-sm font-semibold text-[#021526]">
              Kota
            </label>
            <input
              id="quick-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Contoh: Bandung / Surabaya"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="quick-desc" className="block text-sm font-semibold text-[#021526]">
              Catatan Kerusakan
            </label>
            <textarea
              id="quick-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi jalan minimal 10 karakter..."
              required
              minLength={10}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#021526] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#03346E] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim Laporan..." : "Kirim Keluhan"}
            </button>
          </div>
        </form>
      </section>

      {/* Informasi Pemerintah */}
      <section>
        <div className="flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-[#03346E]" />
          <h2 className="text-lg font-bold text-[#021526]">
            Informasi Perbaikan Jalan
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {ANNOUNCEMENTS.map((item) => (
            <article
              key={item.source}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <p className="text-sm leading-relaxed text-slate-700">
                &ldquo;{item.text}&rdquo;
              </p>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-[#021526]">{item.source}</p>
                <p className="text-xs text-slate-500">{item.date}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
