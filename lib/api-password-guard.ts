import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";

export async function requireChangedPassword(_request?: Request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Harap login ulang" },
      { status: 401 },
    );
  }

  if (session.mustChangePassword) {
    return NextResponse.json(
      {
        success: false,
        message: "Ubah password default terlebih dahulu",
      },
      { status: 403 },
    );
  }

  return null;
}
