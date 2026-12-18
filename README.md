# TechNova — Platform Pelaporan Kerusakan Jalan (Next.js + TypeScript)

Aplikasi web fullstack untuk masyarakat melaporkan kerusakan jalan secara cepat, terstruktur, dan transparan—dibangun menggunakan **Next.js (App Router)**, **TypeScript**, dan **Tailwind CSS**.

## Cara Menjalankan Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

## Skrip Tersedia
- `npm run dev` — Menjalankan server pengembangan lokal
- `npm run typecheck` — Memeriksa tipe TypeScript (`tsc --noEmit`)
- `npm run lint` — Menjalankan ESLint
- `npm run build` — Membangun bundle produksi Next.js
