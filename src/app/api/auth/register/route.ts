import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatZodErrors, registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Data pendaftaran tidak valid.",
          errors: formatZodErrors(parsed.error),
        },
        { status: 422 }
      );
    }

    const { name, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        {
          message: "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.",
          errors: { email: "Email sudah terdaftar." },
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "citizen",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    await setSessionCookie(user.id, user.role);

    return NextResponse.json(
      {
        message: "Pendaftaran berhasil! Selamat datang di TechNova.",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register API error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan saat memproses pendaftaran." },
      { status: 500 }
    );
  }
}
