"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, ImagePlus, Send, Trash2 } from "lucide-react";

export default function NewReportPage() {
  const router = useRouter();
  const [reporterName, setReporterName] = useState("");
  const [address, setAddress] = useState("");
  const [district, setDistrict] = useState("");
  const [subDistrict, setSubDistrict] = useState("");
  const [city, setCity] = useState("");
  const [damageType, setDamageType] = useState("lubang");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.name) setReporterName(data.user.name);
      })
      .catch(() => undefined);
  }, []);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("File yang diunggah harus berupa gambar (JPG/PNG/WebP).");
      return;
    }

    if (file.size > 1_800_000) {
      setError("Ukuran gambar maksimal 1,8 MB agar cepat diproses.");
      return;
    }

    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporterName,
          address,
          district,
          subDistrict,
          city,
          damageType,
          description,
          imageUrl: imageUrl || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstErr = data.errors ? Object.values(data.errors)[0] : null;
        setError(
          (typeof firstErr === "string" && firstErr) ||
            data.message ||
            "Gagal mengirim laporan."
        );
        return;
      }

      router.push("/status");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#021526]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-[#021526]">
            Laporan Kerusakan Jalan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Lengkapi lokasi dan bukti foto agar tim survei cepat menindaklanjuti.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="nama" className="block text-sm font-semibold text-[#021526]">
              Nama Pelapor
            </label>
            <input
              id="nama"
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="jenis_kerusakan" className="block text-sm font-semibold text-[#021526]">
              Jenis Kerusakan
            </label>
            <select
              id="jenis_kerusakan"
              value={damageType}
              onChange={(e) => setDamageType(e.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            >
              <option value="lubang">Jalan Berlubang</option>
              <option value="retak">Jalan Retak</option>
              <option value="amblas">Jalan Amblas</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="alamat" className="block text-sm font-semibold text-[#021526]">
              Alamat / Patokan Lokasi
            </label>
            <input
              id="alamat"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Contoh: Jl. Diponegoro No. 45 dekat jembatan"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="kecamatan" className="block text-sm font-semibold text-[#021526]">
              Kecamatan
            </label>
            <input
              id="kecamatan"
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Contoh: Coblong"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="kelurahan" className="block text-sm font-semibold text-[#021526]">
              Kelurahan
            </label>
            <input
              id="kelurahan"
              type="text"
              value={subDistrict}
              onChange={(e) => setSubDistrict(e.target.value)}
              placeholder="Contoh: Dago"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="kota" className="block text-sm font-semibold text-[#021526]">
              Kota / Kabupaten
            </label>
            <input
              id="kota"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Contoh: Bandung"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="keterangan" className="block text-sm font-semibold text-[#021526]">
              Keterangan Detail
            </label>
            <textarea
              id="keterangan"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsikan perkiraan lebar/kedalaman kerusakan dan dampaknya bagi pengguna jalan..."
              required
              minLength={10}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#03346E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="gambar" className="block text-sm font-semibold text-[#021526]">
              Unggah Foto Bukti (opsional, maks. 1,8 MB)
            </label>
            <div className="mt-1.5">
              {imageUrl ? (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Pratinjau bukti kerusakan"
                    className="max-h-64 w-full object-cover"
                  />
                  <div className="flex items-center justify-between px-4 py-2.5">
                    <span className="text-xs font-medium text-slate-600">
                      Foto siap diunggah bersama laporan
                    </span>
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Foto
                    </button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="gambar"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-[#03346E] hover:bg-slate-100"
                >
                  <ImagePlus className="h-8 w-8 text-[#03346E]" />
                  <span className="mt-2 text-sm font-semibold text-[#021526]">
                    Pilih Foto Kerusakan Jalan
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    JPG, PNG, atau WebP
                  </span>
                </label>
              )}
              <input
                id="gambar"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <Link
              href="/dashboard"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#021526] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#03346E] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim Laporan..." : "Kirim Laporan"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
