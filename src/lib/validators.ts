import { z } from "zod";

export const DAMAGE_TYPES = ["lubang", "retak", "amblas", "lainnya"] as const;
export const REPORT_STATUSES = [
  "pending",
  "in_progress",
  "resolved",
  "rejected",
] as const;

export type DamageType = (typeof DAMAGE_TYPES)[number];
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z
    .string()
    .min(6, "Kata sandi minimal 6 karakter.")
    .max(100, "Kata sandi maksimal 100 karakter."),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const createReportSchema = z.object({
  reporterName: z
    .string()
    .trim()
    .min(2, "Nama pelapor minimal 2 karakter.")
    .max(100, "Nama pelapor maksimal 100 karakter.")
    .optional(),
  address: z
    .string()
    .trim()
    .min(5, "Alamat lokasi minimal 5 karakter.")
    .max(255, "Alamat maksimal 255 karakter."),
  district: z
    .string()
    .trim()
    .min(2, "Kecamatan wajib diisi.")
    .max(100, "Kecamatan maksimal 100 karakter.")
    .default("-"),
  subDistrict: z
    .string()
    .trim()
    .min(2, "Kelurahan wajib diisi.")
    .max(100, "Kelurahan maksimal 100 karakter.")
    .default("-"),
  city: z
    .string()
    .trim()
    .min(2, "Kota wajib diisi.")
    .max(100, "Kota maksimal 100 karakter.")
    .default("-"),
  damageType: z.enum(DAMAGE_TYPES, {
    errorMap: () => ({
      message: "Jenis kerusakan harus salah satu dari: lubang, retak, amblas, lainnya.",
    }),
  }),
  description: z
    .string()
    .trim()
    .min(10, "Keterangan kerusakan minimal 10 karakter.")
    .max(2000, "Keterangan maksimal 2000 karakter."),
  imageUrl: z
    .string()
    .max(2_800_000, "Ukuran gambar terlalu besar (maksimal ~2 MB).")
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("data:image/") ||
        val.startsWith("https://") ||
        val.startsWith("/images/"),
      "Format gambar tidak didukung."
    )
    .optional()
    .nullable(),
});

export const updateReportSchema = z.object({
  status: z
    .enum(REPORT_STATUSES, {
      errorMap: () => ({
        message: "Status tidak valid.",
      }),
    })
    .optional(),
  address: z.string().trim().min(5).max(255).optional(),
  district: z.string().trim().min(1).max(100).optional(),
  subDistrict: z.string().trim().min(1).max(100).optional(),
  city: z.string().trim().min(1).max(100).optional(),
  damageType: z.enum(DAMAGE_TYPES).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
});

export const createMessageSchema = z.object({
  reportId: z.number().int().positive().optional().nullable(),
  subject: z
    .string()
    .trim()
    .min(2, "Subjek pesan minimal 2 karakter.")
    .max(150, "Subjek maksimal 150 karakter."),
  body: z
    .string()
    .trim()
    .min(2, "Isi pesan tidak boleh kosong.")
    .max(2000, "Isi pesan maksimal 2000 karakter."),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(100, "Nama maksimal 100 karakter."),
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z
    .string()
    .min(6, "Kata sandi baru minimal 6 karakter.")
    .max(100)
    .optional()
    .or(z.literal("")),
  avatarUrl: z
    .string()
    .max(1_500_000, "Ukuran foto profil terlalu besar.")
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("data:image/") ||
        val.startsWith("https://") ||
        val.startsWith("/images/"),
      "Format foto profil tidak valid."
    )
    .optional()
    .nullable(),
});

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
