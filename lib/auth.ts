import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { isUsingDefaultPassword } from "@/lib/password-guard";
import { prisma } from "@/lib/prisma";
import type { SessionData } from "@/lib/types/auth-types";

export const AUTH_COOKIE = "sinopsis_auth";
export const AUTH_TOKEN_TTL = 60 * 60 * 24 * 7; // 7 hari

const JWT_SECRET =
  process.env.AUTH_JWT_SECRET ??
  process.env.BETTER_AUTH_SECRET ??
  "sinopsis-cafe-dev-secret-change-me";

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: AUTH_TOKEN_TTL,
};

type TokenPayload = SessionData & { iat: number; exp: number };

function encodeSegment(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function signToken(
  data: SessionData,
  ttlSeconds: number = AUTH_TOKEN_TTL,
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeSegment({ alg: "HS256", typ: "JWT" });
  const payload = encodeSegment({ ...data, iat: now, exp: now + ttlSeconds });
  const signature = createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64url");

  return `${header}.${payload}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expected = createHmac("sha256", JWT_SECRET)
    .update(`${header}.${payload}`)
    .digest("base64url");

  if (!safeEqual(signature, expected)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as TokenPayload;

    if (typeof decoded.exp !== "number") return null;
    if (decoded.exp < Math.floor(Date.now() / 1000)) return null;

    return decoded;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionData | null> {
  const store = await cookies();
  const token = store.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  return {
    user: payload.user,
    permissions: payload.permissions,
    mustChangePassword: payload.mustChangePassword,
  };
}

export async function buildSession(userId: string): Promise<SessionData | null> {
  const user = await prisma.user.findFirst({
    where: { id: userId, isDeleted: false },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      jobTitle: {
        select: {
          name: true,
          department: { select: { id: true, name: true } },
        },
      },
      role: {
        select: {
          permissions: {
            select: {
              permission: { select: { resource: true, action: true } },
            },
          },
        },
      },
    },
  });

  if (!user) return null;

  const permissions =
    user.role?.permissions.map(
      (rp) => `${rp.permission.resource}:${rp.permission.action}`,
    ) ?? [];

  const mustChangePassword = await isUsingDefaultPassword(user.id);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      jobTitle: user.jobTitle?.name ?? undefined,
      departmentId: user.jobTitle?.department?.id ?? undefined,
      department: user.jobTitle?.department?.name ?? undefined,
    },
    permissions,
    mustChangePassword,
  };
}
