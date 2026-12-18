import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createReportSchema,
  formatZodErrors,
  REPORT_STATUSES,
  type ReportStatus,
} from "@/lib/validators";

function generateTicketCode(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `TN-${year}-${suffix}`;
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status");
  const searchParam = searchParams.get("search")?.trim() ?? "";

  const baseWhere = user.role === "admin" ? {} : { userId: user.id };

  const statusFilter =
    statusParam &&
    (REPORT_STATUSES as readonly string[]).includes(statusParam)
      ? { status: statusParam as ReportStatus }
      : {};

  const searchFilter = searchParam
    ? {
        OR: [
          { ticketCode: { contains: searchParam } },
          { address: { contains: searchParam } },
          { city: { contains: searchParam } },
          { description: { contains: searchParam } },
        ],
      }
    : {};

  const [reports, allForCounts] = await Promise.all([
    prisma.report.findMany({
      where: {
        ...baseWhere,
        ...statusFilter,
        ...searchFilter,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.report.groupBy({
      by: ["status"],
      where: baseWhere,
      _count: { status: true },
    }),
  ]);

  const counts: Record<ReportStatus, number> = {
    pending: 0,
    in_progress: 0,
    resolved: 0,
    rejected: 0,
  };

  for (const row of allForCounts) {
    if (row.status in counts) {
      counts[row.status as ReportStatus] = row._count.status;
    }
  }

  return NextResponse.json({
    data: reports,
    counts,
    total: Object.values(counts).reduce((sum, n) => sum + n, 0),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = createReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Mohon periksa kembali isian formulir laporan.",
          errors: formatZodErrors(parsed.error),
        },
        { status: 422 }
      );
    }

    const input = parsed.data;
    const ticketCode = generateTicketCode();

    const report = await prisma.$transaction(async (tx) => {
      const created = await tx.report.create({
        data: {
          ticketCode,
          userId: user.id,
          reporterName: input.reporterName || user.name,
          address: input.address,
          district: input.district || "-",
          subDistrict: input.subDistrict || "-",
          city: input.city || "-",
          damageType: input.damageType,
          description: input.description,
          imageUrl: input.imageUrl ? input.imageUrl : null,
          status: "pending",
        },
      });

      await tx.message.create({
        data: {
          userId: user.id,
          reportId: created.id,
          senderName: "Admin Dinas PU",
          senderRole: "admin",
          subject: `Laporan #${ticketCode} Diterima`,
          body: `Terima kasih ${created.reporterName}, laporan kerusakan jalan di ${created.address} telah tercatat dengan nomor tiket #${ticketCode} dan sedang menunggu pengecekan petugas.`,
        },
      });

      return created;
    });

    return NextResponse.json(
      {
        message: `Laporan berhasil dikirim dengan tiket #${report.ticketCode}.`,
        data: report,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Report POST error:", error);
    return NextResponse.json(
      { message: "Gagal menyimpan laporan kerusakan jalan." },
      { status: 500 }
    );
  }
}
