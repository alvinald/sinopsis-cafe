"use client";

import { useEffect, useState } from "react";

import type { SessionData } from "@/lib/types/auth-types";

export type { SessionData };

export function useSession() {
  const [data, setData] = useState<SessionData | null>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/session", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (active) setData((payload?.session as SessionData | null) ?? null);
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setIsPending(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { data, isPending };
}

export async function login(email: string, password: string) {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const payload = await response.json().catch(() => null);

  return {
    ok: response.ok,
    message: (payload?.message as string | undefined) ?? "Terjadi kesalahan.",
    mustChangePassword: Boolean(payload?.mustChangePassword),
  };
}

export async function logout() {
  await fetch("/api/auth/logout", { method: "POST" });
}
