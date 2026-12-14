import { requireChangedPassword } from "@/lib/api-password-guard";
import { getSession } from "@/lib/auth";
import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { UpdateStockOutStatusSchema } from "@/lib/types/stock-out-types";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireChangedPassword(request);
  if (guard) return guard;
  const session = await getSession();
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

    return NextResponse.json({
      success: true,
      message: "Status barang keluar berhasil diperbarui",
      data: stockOut,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { error: "Barang keluar tidak ditemukan" },
        { status: 404 },
      );
    }

    console.error("Error updating stock-out status:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status barang keluar" },
      { status: 500 },
    );
  }
}
