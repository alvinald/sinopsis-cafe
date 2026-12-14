import { NextRequest, NextResponse } from "next/server";

import {
  AUTH_COOKIE,
  authCookieOptions,
  buildSession,
  getSession,
  signToken,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { ChangePasswordRequestSchema } from "@/lib/types/change-password-types";

export async function POST(request: NextRequest) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Harap login ulang" },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = ChangePasswordRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: parsed.error.issues[0]?.message || "Data tidak valid",
      },
      { status: 400 },
    );
  }

  try {
    const account = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        providerId: "credential",
      },
      select: { id: true, password: true },
    });

    if (!account?.password) {
      return NextResponse.json(
        { success: false, message: "Kredensial akun tidak ditemukan" },
        { status: 404 },
      );
    }

    const isValid = await verifyPassword(
      account.password,
      parsed.data.currentPassword,
    );

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Kata sandi saat ini salah" },
        { status: 403 },
      );
    }

    const hashedPassword = await hashPassword(parsed.data.newPassword);

    await prisma.account.update({
      where: { id: account.id },
      data: { password: hashedPassword },
    });

    // Terbitkan ulang token supaya status mustChangePassword ikut terbarui.
    const refreshed = await buildSession(session.user.id);
    const response = NextResponse.json({
      success: true,
      message: "Kata sandi berhasil diubah",
    });

    if (refreshed) {
      response.cookies.set(
        AUTH_COOKIE,
        signToken(refreshed),
        authCookieOptions,
      );
    }

    return response;
  } catch (error) {
    console.error("Error changing password:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengubah kata sandi" },
      { status: 500 },
    );
  }
}
