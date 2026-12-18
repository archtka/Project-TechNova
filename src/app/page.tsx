import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: Camera,
    title: "Laporan Lengkap + Foto Bukti",
    description:
      "Laporkan jalan berlubang, retak, atau amblas lengkap dengan detail alamat, kelurahan, kecamatan, dan foto langsung dari perangkat Anda.",
  },
  {
    icon: Activity,
    title: "Pantau Status Secara Transparan",
    description:
      "Lacak setiap tahapan penanganan laporan mulai dari pengecekan lapangan, tahap perbaikan, hingga selesai diperbaiki.",
  },
  {
    icon: MessageSquare,
    title: "Kotak Pesan & Panggilan Darurat",
    description:
      "Terima pembaruan langsung dari petugas dinas di kotak pesan dan akses cepat nomor darurat untuk kondisi jalan berbahaya.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Daftar atau Masuk Akun",
    description:
      "Buat akun warga dalam hitungan detik agar semua riwayat laporan Anda tersimpan aman.",
  },
  {
    step: "02",
    title: "Kirim Lokasi & Foto Kerusakan",
    description:
      "Isi lokasi kejadian, pilih kategori kerusakan jalan, dan unggah foto kondisi terkini.",
  },
  {
    step: "03",
    title: "Pantau Hingga Selesai",
    description:
      "Lihat progres perbaikan dari status pengecekan sampai selesai, sekaligus berdiskusi lewat kotak pesan.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo-circle.png"
              alt="Logo TechNova"
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover shadow-sm"
              priority
            />
            <div className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight text-[#021526]">
                TechNova
              </span>
              <span className="hidden text-xs font-medium text-slate-500 sm:block">
                Pelaporan Infrastruktur Jalan
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navigasi halaman depan"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            <a href="#fitur" className="transition hover:text-[#021526]">
              Fitur
            </a>
            <a href="#cara-kerja" className="transition hover:text-[#021526]">
              Cara Kerja
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/signin"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#021526] transition hover:bg-slate-100"
            >
              Masuk
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#021526] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#03346E]"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="technova-gradient relative overflow-hidden text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
            <div className="text-center lg:col-span-7 lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#E2E2B6] uppercase backdrop-blur-sm">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Layanan Pengaduan Masyarakat
              </span>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight uppercase sm:text-5xl lg:text-6xl">
                Sampaikan Keluhanmu!
              </h1>

              <p className="mx-auto mt-6 max-w-xl rounded-xl border-l-4 border-[#E2E2B6] bg-white/10 p-5 text-base leading-relaxed text-slate-100 backdrop-blur-sm sm:text-lg lg:mx-0">
                TechNova hadir sebagai solusi bagi masyarakat untuk melaporkan
                kerusakan jalan secara cepat, akurat, dan terdokumentasi—agar
                perbaikan infrastruktur berjalan lebih transparan.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                <Link
                  href="/signup"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E2E2B6] px-7 py-3.5 text-base font-bold text-[#021526] shadow-lg transition hover:bg-[#efeccf] sm:w-auto"
                >
                  Coba Sekarang
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/signin"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/20 sm:w-auto"
                >
                  Sudah Punya Akun
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-200 lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#E2E2B6]" aria-hidden="true" />
                  Gratis untuk warga
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#E2E2B6]" aria-hidden="true" />
                  Terstruktur per lokasi
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <PhoneCall className="h-4 w-4 text-[#E2E2B6]" aria-hidden="true" />
                  Akses kontak darurat
                </span>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <div className="relative rounded-3xl border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md">
                <Image
                  src="/images/logo-transparent.png"
                  alt="Ilustrasi Aplikasi TechNova"
                  width={320}
                  height={320}
                  className="h-60 w-60 object-contain sm:h-72 sm:w-72"
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* Fitur Utama */}
        <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#021526] sm:text-3xl">
              Dirancang untuk Pelaporan yang Cepat &amp; Akurat
            </h2>
            <p className="mt-3 text-slate-600">
              Satu platform terpadu untuk melaporkan kerusakan jalan, melacak
              tindak lanjut dinas, dan menerima pembaruan secara transparan.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#021526] text-[#E2E2B6]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#021526]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Alur Cara Kerja */}
        <section id="cara-kerja" className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-[#021526] sm:text-3xl">
                3 Langkah Mudah Melapor
              </h2>
              <p className="mt-3 text-slate-600">
                Laporkan kerusakan jalan di sekitar Anda langsung dari ponsel
                maupun komputer.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
                >
                  <span className="inline-block rounded-lg bg-[#6EACDA]/20 px-3 py-1 text-sm font-extrabold text-[#03346E]">
                    Langkah {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#021526]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#021526] py-8 text-center text-sm text-slate-300">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="font-semibold text-white">TechNova</p>
          <p className="mt-1 text-slate-400">
            &copy; {new Date().getFullYear()} TechNova — Platform Aspirasi &amp;
            Pelaporan Infrastruktur Jalan.
          </p>
        </div>
      </footer>
    </div>
  );
}
