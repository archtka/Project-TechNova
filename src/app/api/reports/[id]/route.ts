import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatZodErrors, updateReportSchema } from "@/lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseReportId(rawId: string): number | null {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseReportId(rawId);
  if (!id) {
    return NextResponse.json({ message: "ID laporan tidak valid." }, { status: 400 });
  }

  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) {
    return NextResponse.json({ message: "Laporan tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "admin" && report.userId !== user.id) {
    return NextResponse.json({ message: "Anda tidak memiliki akses ke laporan ini." }, { status: 403 });
  }

  return NextResponse.json({ data: report });
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseReportId(rawId);
  if (!id) {
    return NextResponse.json({ message: "ID laporan tidak valid." }, { status: 400 });
  }

  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) {
    return NextResponse.json({ message: "Laporan tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "admin" && report.userId !== user.id) {
    return NextResponse.json({ message: "Anda tidak memiliki izin mengubah laporan ini." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message: "Data pembaruan laporan tidak valid.",
        errors: formatZodErrors(parsed.error),
      },
      { status: 422 }
    );
  }

  if (parsed.data.status && user.role !== "admin") {
    return NextResponse.json(
      { message: "Hanya admin dinas yang dapat mengubah status penanganan laporan." },
      { status: 403 }
    );
  }

  const updated = await prisma.report.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({
    message: "Laporan berhasil diperbarui.",
    data: updated,
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const { id: rawId } = await context.params;
  const id = parseReportId(rawId);
  if (!id) {
    return NextResponse.json({ message: "ID laporan tidak valid." }, { status: 400 });
  }

  const report = await prisma.report.findUnique({ where: { id } });
  if (!report) {
    return NextResponse.json({ message: "Laporan tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "admin" && report.userId !== user.id) {
    return NextResponse.json({ message: "Anda tidak memiliki izin menghapus laporan ini." }, { status: 403 });
  }

  await prisma.report.delete({ where: { id } });

  return NextResponse.json({ message: "Laporan berhasil dihapus." });
}
