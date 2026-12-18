import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createMessageSchema, formatZodErrors } from "@/lib/validators";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const where = user.role === "admin" ? {} : { userId: user.id };

  const messages = await prisma.message.findMany({
    where,
    include: {
      report: {
        select: {
          id: true,
          ticketCode: true,
          address: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ data: messages });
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
    const parsed = createMessageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Isi pesan tidak valid.",
          errors: formatZodErrors(parsed.error),
        },
        { status: 422 }
      );
    }

    const { reportId, subject, body: messageBody } = parsed.data;

    let targetUserId = user.id;
    if (reportId) {
      const report = await prisma.report.findUnique({ where: { id: reportId } });
      if (!report) {
        return NextResponse.json(
          { message: "Laporan terkait tidak ditemukan." },
          { status: 404 }
        );
      }
      if (user.role !== "admin" && report.userId !== user.id) {
        return NextResponse.json(
          { message: "Anda tidak memiliki akses ke laporan tersebut." },
          { status: 403 }
        );
      }
      targetUserId = report.userId;
    }

    const message = await prisma.message.create({
      data: {
        userId: targetUserId,
        reportId: reportId ?? null,
        senderName: user.name,
        senderRole: user.role === "admin" ? "admin" : "citizen",
        subject,
        body: messageBody,
      },
      include: {
        report: {
          select: {
            id: true,
            ticketCode: true,
            address: true,
            status: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Pesan berhasil dikirim.",
        data: message,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Message POST error:", error);
    return NextResponse.json(
      { message: "Gagal mengirim pesan." },
      { status: 500 }
    );
  }
}
