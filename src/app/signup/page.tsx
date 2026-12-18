"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertCircle, ArrowLeft, UserPlus } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Kata sandi dan konfirmasi kata sandi tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        const firstFieldError = data.errors
          ? Object.values(data.errors)[0]
          : null;
        setError(
          (typeof firstFieldError === "string" && firstFieldError) ||
            data.message ||
            "Pendaftaran gagal."
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi sesaat.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="technova-gradient flex min-h-screen flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl sm:p-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-[#021526]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Beranda
        </Link>

        <div className="mt-4 flex flex-col items-center text-center">
          <Image
            src="/images/logo-circle.png"
            alt="Logo TechNova"
            width={56}
            height={56}
            className="h-14 w-14 rounded-full object-cover shadow-sm"
          />
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#021526]">
            TECHNOVA
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Buat akun warga untuk mulai melapor
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-center text-sm font-semibold">
          <Link
            href="/signin"
            className="rounded-lg py-2 text-slate-600 transition hover:text-[#021526]"
          >
            Masuk
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-[#021526] py-2 text-white shadow-xs"
          >
            Daftar
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-[#021526]"
            >
              Nama Lengkap
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama lengkap"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#021526] focus:border-[#03346E] focus:bg-white focus:ring-2 focus:ring-[#6EACDA]/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-[#021526]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#021526] focus:border-[#03346E] focus:bg-white focus:ring-2 focus:ring-[#6EACDA]/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-[#021526]"
            >
              Kata Sandi (min. 6 karakter)
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Buat kata sandi"
              minLength={6}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#021526] focus:border-[#03346E] focus:bg-white focus:ring-2 focus:ring-[#6EACDA]/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm font-semibold text-[#021526]"
            >
              Konfirmasi Kata Sandi
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi"
              minLength={6}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#021526] focus:border-[#03346E] focus:bg-white focus:ring-2 focus:ring-[#6EACDA]/40 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#021526] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#03346E] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? "Mendaftarkan..." : "Daftar Sekarang"}
          </button>
        </form>
      </div>
    </div>
  );
}
