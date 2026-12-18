# TechNova — Platform Pelaporan Kerusakan Jalan (Next.js + TypeScript Fullstack)

Aplikasi web fullstack bagi masyarakat untuk melaporkan kerusakan jalan secara cepat, terstruktur, dan transparan, serta memantau progres penanganannya bersama dinas terkait. Dibangun menggunakan **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma ORM (SQL)**, **Zod**, dan **Playwright E2E Testing**.

---

## Fitur Utama

- **Autentikasi & Otorisasi Berbasis Role (`citizen` & `admin`):** Daftar, masuk, dan keluar menggunakan **Signed HTTP-only Cookie (HMAC-SHA256)** + hashing kata sandi `bcryptjs`, serta proteksi rute di sisi server (`(portal)/layout.tsx`).
- **Dashboard & Keluhan Cepat (`/dashboard`):** Ringkasan KPI jumlah laporan berdasarkan status, formulir pengaduan cepat, dan informasi perbaikan jalan.
- **Pelaporan Lengkap + Unggah Foto (`/reports/new`):** Pengiriman laporan kerusakan jalan (`lubang`, `retak`, `amblas`, `lainnya`) beserta alamat, kecamatan, kelurahan, kota, keterangan, dan pratinjau foto bukti—dengan transaksi atomik `prisma.$transaction` yang otomatis membuat tiket `#TN-YYYY-XXXX` dan pesan konfirmasi.
- **Pelacakan Status & Panel Admin (`/status`):** Filter tab status, pencarian real-time, hapus laporan, dan **dropdown pembaruan status langsung khusus Admin Dinas**.
- **Kotak Pesan Interaktif (`/messages`):** Tampilan 2 panel untuk membaca pembaruan petugas dan mengirim balasan tersimpan ke database SQL.
- **Panggilan Darurat (`/emergency`) & Pengaturan Profil (`/profile`):** Akses cepat kontak darurat (`tel:`) serta pembaruan profil, avatar, dan kata sandi.
- **Automated End-to-End Testing & CI:** 4 skenario tes **Playwright** yang berjalan otomatis di **GitHub Actions** bersama `typecheck`, `lint`, dan `build`.

---

## Arsitektur & Relasi Database (ERD)

```mermaid
flowchart LR
  UI["Next.js App Router\n(React + TypeScript + Tailwind)"] -->|fetch + HTTP-only Cookie| API["Next.js Route Handlers\n(/api/* + Zod Validation)"]
  API -->|Prisma ORM| DB["SQL Database\n(SQLite Lokal / PostgreSQL Produksi)"]
```

```mermaid
erDiagram
    USER ||--o{ REPORT : "mengirim"
    USER ||--o{ MESSAGE : "menerima/mengirim"
    REPORT ||--o{ MESSAGE : "terkait"

    USER {
        int id PK
        string name
        string email UK
        string passwordHash
        string role
        string avatarUrl
    }
    REPORT {
        int id PK
        string ticketCode UK
        int userId FK
        string reporterName
        string address
        string district
        string subDistrict
        string city
        string damageType
        string description
        string imageUrl
        string status
    }
    MESSAGE {
        int id PK
        int userId FK
        int reportId FK
        string senderName
        string senderRole
        string subject
        string body
    }
```

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript (Strict), Tailwind CSS v4, Lucide Icons
- **Backend:** Next.js Route Handlers (Node.js runtime), Zod Validation, HMAC-SHA256 Signed Cookies, `bcryptjs`
- **Database:** Prisma ORM (`SQLite` untuk lokal/CI, kompatibel `PostgreSQL` / `MySQL` untuk produksi)
- **Testing & CI:** Playwright E2E (`@playwright/test`), ESLint, TypeScript `tsc`, GitHub Actions

---

## Cara Menjalankan Secara Lokal

1. **Clone repositori & instal dependensi:**
   ```bash
   git clone https://github.com/archtka/Project-TechNova.git
   cd Project-TechNova
   npm install
   ```
2. **Salin konfigurasi environment:**
   ```bash
   cp .env.example .env
   ```
3. **Siapkan database & isi data demo otomatis:**
   ```bash
   npm run db:setup
   ```
4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

### Akun Demo (Hasil Seeder)
| Peran | Email | Password |
| :--- | :--- | :--- |
| **Warga** | `warga@technova.test` | `password123` |
| **Admin Dinas** | `admin@technova.test` | `password123` |

---

## Dokumentasi RESTful API (`/api`)

| Method | Endpoint | Auth | Keterangan |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Publik | Daftar akun warga baru & set cookie sesi |
| `POST` | `/api/auth/login` | Publik | Login & set cookie sesi (`technova_session`) |
| `POST` | `/api/auth/logout` | Cookie | Hapus cookie sesi |
| `GET` | `/api/auth/me` | Cookie | Data profil akun yang sedang login |
| `PATCH` | `/api/profile` | Cookie | Perbarui nama, email, foto profil, atau kata sandi |
| `GET` | `/api/reports` | Cookie | Daftar laporan (`?status=&search=`) + ringkasan hitungan |
| `POST` | `/api/reports` | Cookie | Kirim laporan baru + pesan konfirmasi otomatis |
| `GET/PATCH/DELETE` | `/api/reports/[id]` | Cookie | Detail, ubah status (Admin) / data, dan hapus laporan |
| `GET/POST` | `/api/messages` | Cookie | Ambil daftar pesan & kirim balasan baru |

---

## Menjalankan Quality Check & Automated E2E Testing (Playwright)

```bash
# 1. Cek TypeScript, ESLint, dan production build
npm run typecheck
npm run lint
npm run build

# 2. Instal browser Chromium Playwright (cukup sekali)
npx playwright install chromium

# 3. Jalankan tes End-to-End Playwright
npm run test:e2e
```
