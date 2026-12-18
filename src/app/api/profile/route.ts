import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatZodErrors, updateProfileSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { message: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Data profil tidak valid.",
          errors: formatZodErrors(parsed.error),
        },
        { status: 422 }
      );
    }

    const { name, email, password, avatarUrl } = parsed.data;

    if (email !== user.email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing && existing.id !== user.id) {
        return NextResponse.json(
          {
            message: "Email tersebut sudah digunakan oleh akun lain.",
            errors: { email: "Email sudah digunakan." },
          },
          { status: 409 }
        );
      }
    }

    const updateData: {
      name: string;
      email: string;
      avatarUrl?: string | null;
      passwordHash?: string;
    } = { name, email };

    if (avatarUrl !== undefined) {
      updateData.avatarUrl = avatarUrl === "" ? null : avatarUrl;
    }

    if (password && password.length >= 6) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      message: "Profil berhasil diperbarui.",
      user: updated,
    });
  } catch (error) {
    console.error("Profile PATCH error:", error);
    return NextResponse.json(
      { message: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
