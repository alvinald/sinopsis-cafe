import { requireChangedPassword } from "@/lib/api-password-guard";
import { getSession } from "@/lib/auth";
import { getStockReportByDateRange } from "@/lib/stock-checkpoint";
import { StockReportQuerySchema } from "@/lib/types/stock-report-types";
import { format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const guard = await requireChangedPassword(request);
  if (guard) return guard;
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Harap login ulang" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);

    const parsed = StockReportQuerySchema.safeParse({
      startDate: searchParams.get("startDate") ?? undefined,
      endDate: searchParams.get("endDate") ?? undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Parameter tanggal tidak valid",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    // Default ke hari ini (WIB) jika query param tidak dikirim
    const today = format(new Date(), "yyyy-MM-dd");
    const startDate = parsed.data.startDate ?? today;
    const endDate = parsed.data.endDate ?? startDate;

    const data = await getStockReportByDateRange(startDate, endDate);

    return NextResponse.json({
      data,
      meta: {
        startDate,
        endDate,
        totalItems: data.length,
      },
    });
  } catch (error) {
    console.error("[GET /api/stock-report] Error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil laporan stok" },
      { status: 500 },
    );
  }
}
