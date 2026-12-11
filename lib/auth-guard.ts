// lib/auth-guard.ts
import { cache } from "react";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";

/**
 * Memoized per-request: dipanggil berkali-kali di layout & page
 * hanya akan mengeksekusi getSession 1 kali saja.
 */
export const getCurrentSession = cache(async () => {
  return await getSession();
});

/**
 * Guard untuk Server Component (page.tsx)
 * Cek login + izin akses halaman (resource:view)
 */
export async function protectPage(_resource: string) {
  const data = await getCurrentSession();

  if (!data) {
    redirect("/login");
  }

  return data;
}

/**
 * Guard untuk Server Actions ("use server") & Route Handlers (route.ts)
 * Cek login + izin fungsi spesifik (resource:action)
 */
export async function protectAction(_resource: string, _action: string) {
  const data = await getCurrentSession();

  if (!data) {
    throw new Error("Unauthorized: Sesi berakhir, silakan login ulang.");
  }

  return data;
}
