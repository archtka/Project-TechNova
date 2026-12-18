"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AlertCircle, ArrowLeft, LogIn } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Gagal masuk. Periksa email dan kata sandi Anda.");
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
            Masuk untuk melaporkan &amp; memantau kerusakan jalan
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-center text-sm font-semibold">
          <Link
            href="/signin"
            className="rounded-lg bg-[#021526] py-2 text-white shadow-xs"
          >
            Masuk
          </Link>
          <Link
            href="/signup"
            className="rounded-lg py-2 text-slate-600 transition hover:text-[#021526]"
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
              placeholder="warga@technova.test"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#021526] focus:border-[#03346E] focus:bg-white focus:ring-2 focus:ring-[#6EACDA]/40 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-[#021526]"
            >
              Kata Sandi
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-[#021526] focus:border-[#03346E] focus:bg-white focus:ring-2 focus:ring-[#6EACDA]/40 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#021526] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#03346E] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
          <p className="font-bold text-[#021526]">Akun Demo (password: <code>password123</code>):</p>
          <p className="mt-1">
            Warga: <code className="rounded bg-slate-200 px-1">warga@technova.test</code>
          </p>
          <p className="mt-0.5">
            Admin Dinas: <code className="rounded bg-slate-200 px-1">admin@technova.test</code>
          </p>
        </div>
      </div>
    </div>
  );
}
