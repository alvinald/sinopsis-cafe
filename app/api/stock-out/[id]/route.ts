import { requireChangedPassword } from "@/lib/api-password-guard";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UpdateStockOutStatusSchema } from "@/lib/types/stock-out-types";
import { NextRequest, NextResponse } from "next/server";

const NOT_FOUND = "STOCK_OUT_TIDAK_DITEMUKAN";
const INSUFFICIENT_STOCK = "STOK_TIDAK_CUKUP";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireChangedPassword(request);
  if (guard) return guard;
  const session = await auth.api.getSession({ headers: request.headers });
  const { id } = await params;

  if (!session) {
    return NextResponse.json({ error: "Harap login ulang" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = UpdateStockOutStatusSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data tidak valid", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { status } = parsed.data;
  const now = new Date();

  try {
    const stockOut = await prisma.stockOut.update({
      where: { id },
      data: {
        status,
        ...(status === "SENT" && {
          sentById: session.user.id,
          sentAt: now,
        }),
        ...(status === "RECEIVED" && {
          receivedById: session.user.id,
          receivedAt: now,
        }),
        ...(status === "CANCELLED" && {
          cancelledById: session.user.id,
        }),
      },
    });

    return NextResponse.json(stockOut);
  } catch (error) {
    if (error instanceof Error && error.message === NOT_FOUND) {
      return NextResponse.json(
        {
          error: "Stock out tidak ditemukan",
          message: "Stock out tidak ditemukan",
        },
        { status: 404 },
      );
    }

    if (error instanceof Error && error.message === INSUFFICIENT_STOCK) {
      return NextResponse.json(
        {
          error: "Stok tidak cukup",
          message: "Stok tidak cukup untuk menerima stock-out ini",
        },
        { status: 409 },
      );
    }

    console.error("Error updating stock-out status:", error);
    return NextResponse.json(
      {
        error: "Gagal memperbarui status stock-out",
        message: "Gagal memperbarui status stock-out",
      },
      { status: 500 },
    );
  }
}
