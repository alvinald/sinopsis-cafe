import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import {
  AUTH_COOKIE,
  authCookieOptions,
  buildSession,
  signToken,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Email atau kata sandi tidak valid" },
      { status: 400 },
    );
  }

  const email = parsed.data.email.trim().toLowerCase();

  const user = await prisma.user.findFirst({
    where: { email: email, isDeleted: false },
    select: {
      id: true,
      status: true,
      accounts: {
        where: { providerId: "credential" },
        select: { password: true },
        take: 1,
      },
    },
  });
  const passwordHash = user?.accounts[0]?.password;

  if (
    !user ||
    user.status !== "ACTIVE" ||
    !passwordHash ||
    !(await verifyPassword(passwordHash, parsed.data.password))
  ) {
    return NextResponse.json(
      { success: false, message: "Email atau kata sandi salah" },
      { status: 401 },
    );
  }

  const session = await buildSession(user.id);
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Akun tidak ditemukan" },
      { status: 401 },
    );
  }

  const response = NextResponse.json({
    success: true,
    mustChangePassword: session.mustChangePassword,
  });
  response.cookies.set(AUTH_COOKIE, signToken(session), authCookieOptions);

  return response;
}
