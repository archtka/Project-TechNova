import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatZodErrors, loginSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Email dan kata sandi wajib diisi dengan benar.",
          errors: formatZodErrors(parsed.error),
        },
        { status: 422 }
      );
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json(
        { message: "Email atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    await setSessionCookie(user.id, user.role);

    return NextResponse.json({
      message: `Selamat datang kembali, ${user.name}!`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login API error:", error);
    return NextResponse.json(
      { message: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}
