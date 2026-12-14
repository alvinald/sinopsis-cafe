"use client";

import { format, parseISO, subMonths } from "date-fns";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { LoadingScreen } from "@/components/loading";
import { PageHeader } from "@/components/page/page-header";
import { StockReportFilter } from "@/components/page/stock-report/stock-report-filter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSession } from "@/lib/auth-client";
import { exportToExcel } from "@/lib/export-excel";
import { can } from "@/lib/rbac";
import { cn } from "@/lib/utils";
import { type StockReportRow } from "@/lib/types/stock-report-types";

function getDefaultDateRange() {
  const today = new Date();

  return {
    from: format(subMonths(today, 1), "yyyy-MM-dd"),
    to: format(today, "yyyy-MM-dd"),
  };
}

type ExportRow = Record<string, string | number>;
type SortKey = keyof Pick<
  StockReportRow,
  | "sku"
  | "name"
  | "unit"
  | "openingStock"
  | "stockIn"
  | "stockOut"
  | "closingStock"
>;
type SortDir = "asc" | "desc";

function compareValues(a: string | number, b: string | number, dir: SortDir) {
  const result =
    typeof a === "number" && typeof b === "number"
      ? a - b
      : String(a).localeCompare(String(b), "id", {
          numeric: true,
          sensitivity: "base",
        });
  return dir === "asc" ? result : -result;
}

function SortableHead({
  label,
  columnKey,
  align = "left",
  sort,
  onSort,
}: {
  label: string;
  columnKey: SortKey;
  align?: "left" | "right";
  sort: { key: SortKey; dir: SortDir };
  onSort: (key: SortKey) => void;
}) {
  const active = sort.key === columnKey;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <TableHead className={align === "right" ? "text-right" : undefined}>
      <button
        type="button"
        onClick={() => onSort(columnKey)}
        className={cn(
          "inline-flex items-center gap-1 hover:text-foreground",
          align === "right" && "ml-auto",
        )}
      >
        <span>{label}</span>
        <Icon
          className={cn(
            "size-3.5",
            active ? "text-foreground" : "text-muted-foreground/70",
          )}
        />
      </button>
    </TableHead>
  );
}

export default function StockReportPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [dateRange, setDateRange] = useState(getDefaultDateRange);
  const [rows, setRows] = useState<StockReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "name",
    dir: "asc",
  });

  const isInvalidRange = Boolean(
    dateRange.from && dateRange.to && dateRange.from > dateRange.to,
  );

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (!can(session.permissions, "STOCKREPORT:VIEW")) {
      router.replace("/forbidden");
    }
  }, [isPending, session, router]);

  const fetchData = useCallback(async () => {
    if (!session || isInvalidRange) {
      setRows([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (dateRange.from) params.set("startDate", dateRange.from);
      if (dateRange.to) params.set("endDate", dateRange.to);

      const response = await fetch(`/api/stock-report?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Gagal mengambil laporan stok");
      }

      const result = (await response.json()) as { data?: StockReportRow[] };
      setRows(result.data ?? []);
    } catch (error) {
      console.error("Error fetching stock report:", error);
      toast.error("Gagal memuat laporan stok");
    } finally {
      setLoading(false);
    }
  }, [dateRange.from, dateRange.to, isInvalidRange, session]);

  useEffect(() => {
    queueMicrotask(() => {
      void fetchData();
    });
  }, [fetchData]);

  const sortedRows = useMemo(() => {
    return [...rows].sort((a, b) =>
      compareValues(a[sort.key], b[sort.key], sort.dir),
    );
  }, [rows, sort]);

  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, row) => ({
          stockIn: acc.stockIn + row.stockIn,
          stockOut: acc.stockOut + row.stockOut,
        }),
        { stockIn: 0, stockOut: 0 },
      ),
    [rows],
  );

  function handleSort(key: SortKey) {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  }

  function handleExport() {
    if (sortedRows.length === 0) {
      toast.error("Tidak ada data untuk diekspor");
      return;
    }

    const exportRows: ExportRow[] = sortedRows.map((row) => ({
      SKU: row.sku,
      "Nama Barang": row.name,
      Satuan: row.unit,
      "Stok Awal": row.openingStock,
      "Barang Masuk": row.stockIn,
      "Barang Keluar": row.stockOut,
      "Stok Akhir": row.closingStock,
    }));

    const periodLabel =
      dateRange.from && dateRange.to
        ? `Periode: ${format(parseISO(dateRange.from), "dd MMM yyyy")} - ${format(parseISO(dateRange.to), "dd MMM yyyy")}`
        : "Periode: Semua tanggal";

    exportToExcel({
      fileName: `laporan-stok_${dateRange.from || "semua"}_${dateRange.to || "all"}`,
      sheets: [
        {
          sheetName: "Laporan Stok",
          title: "Laporan Stok",
          subtitle: periodLabel,
          data: exportRows,
          columns: [
            { header: "SKU", key: "SKU", width: 18 },
            { header: "Nama Barang", key: "Nama Barang", width: 30 },
            { header: "Satuan", key: "Satuan", width: 10 },
            { header: "Stok Awal", key: "Stok Awal", width: 12, align: "right", format: "number" },
            { header: "Barang Masuk", key: "Barang Masuk", width: 14, align: "right", format: "number" },
            { header: "Barang Keluar", key: "Barang Keluar", width: 14, align: "right", format: "number" },
            { header: "Stok Akhir", key: "Stok Akhir", width: 12, align: "right", format: "number" },
          ],
          totalRow: {
            SKU: "TOTAL",
            "Nama Barang": `${sortedRows.length} barang`,
            Satuan: "",
            "Stok Awal": sortedRows.reduce((sum, row) => sum + row.openingStock, 0),
            "Barang Masuk": totals.stockIn,
            "Barang Keluar": totals.stockOut,
            "Stok Akhir": sortedRows.reduce((sum, row) => sum + row.closingStock, 0),
          },
        },
      ],
    });

    toast.success("Berhasil", {
      description: "Laporan stok berhasil diekspor.",
    });
  }

  if (isPending || loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="py-4 md:py-6">
      <div className="mx-auto w-full space-y-4 px-4 lg:px-6">
        <PageHeader
          title="Laporan Stok"
          description="Ringkasan pergerakan stok dari transaksi yang sudah diterima pada rentang tanggal dipilih."
        />

        <StockReportFilter
          from={dateRange.from}
          to={dateRange.to}
          onFromChange={(value) =>
            setDateRange((current) => ({ ...current, from: value }))
          }
          onToChange={(value) =>
            setDateRange((current) => ({ ...current, to: value }))
          }
          onReset={() => setDateRange(getDefaultDateRange())}
          onExport={handleExport}
          exportDisabled={sortedRows.length === 0}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">Total Barang Masuk</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {totals.stockIn.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-xs text-muted-foreground">Total Barang Keluar</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {totals.stockOut.toLocaleString("id-ID")}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <SortableHead
                  label="SKU"
                  columnKey="sku"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortableHead
                  label="Nama Barang"
                  columnKey="name"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortableHead
                  label="Satuan"
                  columnKey="unit"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortableHead
                  label="Stok Awal"
                  columnKey="openingStock"
                  align="right"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortableHead
                  label="Barang Masuk"
                  columnKey="stockIn"
                  align="right"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortableHead
                  label="Barang Keluar"
                  columnKey="stockOut"
                  align="right"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortableHead
                  label="Stok Akhir"
                  columnKey="closingStock"
                  align="right"
                  sort={sort}
                  onSort={handleSort}
                />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedRows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="h-24 text-center text-sm text-muted-foreground"
                  >
                    Tidak ada data stok pada rentang tanggal ini.
                  </TableCell>
                </TableRow>
              ) : (
                sortedRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {row.sku}
                    </TableCell>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>{row.unit}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {row.openingStock.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-emerald-600">
                      {row.stockIn.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-destructive">
                      {row.stockOut.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {row.closingStock.toLocaleString("id-ID")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
