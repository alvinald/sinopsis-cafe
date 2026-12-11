import { prisma } from "./prisma";
import { StockReportRow } from "./types/stock-report-types";

export async function getStockReportByDateRange(
  startDate: string, // format "YYYY-MM-DD"
  endDate: string, // format "YYYY-MM-DD"
  isActive?: boolean, // Hanya ambil item aktif (isDeleted = false)
): Promise<StockReportRow[]> {
  // Konversi range tanggal ke DateTime untuk filter transaksi (sesuaikan zona waktu WIB +07:00)
  const startDateTime = new Date(`${startDate}T00:00:00.000+07:00`);
  const endDateTime = new Date(`${endDate}T23:59:59.999+07:00`);

  const [items, stockInSums, stockOutSums] = await Promise.all([
    // 1. Ambil semua item aktif + checkpoint pada startDate
    prisma.item.findMany({
      where: {
        isDeleted: false,
        ...(isActive !== undefined && {
          status: isActive ? "ACTIVE" : "INACTIVE",
        }),
      },
      select: {
        id: true,
        sku: true,
        name: true,
        unit: true,
        stockCheckpoints: {
          where: {
            date: startDate,
          },
          take: 1,
          select: {
            openingStock: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    }),

    // 2. SUM qty dari transaksi StockIn sampai endDate
    prisma.stockInItem.groupBy({
      by: ["itemId"],
      where: {
        stockIn: {
          status: "RECEIVED",
          receivedAt: {
            gte: startDateTime,
            lte: endDateTime,
          },
        },
      },
      _sum: {
        qty: true, // Sesuaikan jika nama kolomnya quantity
      },
    }),

    // 3. SUM qty dari transaksi StockOut sampai endDate
    prisma.stockOutItem.groupBy({
      by: ["itemId"],
      where: {
        stockOut: {
          status: "RECEIVED", // Hanya hitung yang sudah diterima
          receivedAt: {
            gte: startDateTime,
            lte: endDateTime,
          },
        },
      },
      _sum: {
        qty: true, // Sesuaikan jika nama kolomnya quantity
      },
    }),
  ]);

  // Mapping hasil groupBy ke Map agar lookup O(1)
  const inMap = new Map(
    stockInSums.map((row) => [row.itemId, row._sum.qty ?? 0]),
  );
  const outMap = new Map(
    stockOutSums.map((row) => [row.itemId, row._sum.qty ?? 0]),
  );

  // Gabungkan semua data menjadi baris laporan
  const report: StockReportRow[] = items.map((item) => {
    const checkpoint = item.stockCheckpoints[0];
    const stokAwal = checkpoint ? checkpoint.openingStock : 0;
    const totalIn = inMap.get(item.id) ?? 0;
    const totalOut = outMap.get(item.id) ?? 0;
    const stokAkhir = stokAwal + totalIn - totalOut;

    return {
      id: item.id,
      sku: item.sku,
      name: item.name,
      unit: item.unit,
      openingStock: stokAwal,
      stockIn: totalIn,
      stockOut: totalOut,
      closingStock: stokAkhir,
    };
  });

  return report;
}
