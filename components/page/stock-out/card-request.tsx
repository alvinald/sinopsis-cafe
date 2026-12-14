import { Button } from "@/components/ui/button";
import { StockOut } from "@/lib/types/stock-out-types";
import { cn } from "@/lib/utils";
import { Eye, Pencil } from "lucide-react";
import CardAction from "./card-action";
import { StockOutStatus } from "@/lib/generated/prisma/enums";
import { formatDate } from "date-fns";

export function CardRequest({
  stockOut,
  canSent,
  onMove,
  onOpen,
  onEdit,
}: {
  stockOut: StockOut;
  canSent: boolean;
  onMove: (
    id: string,
    status: StockOutStatus,
    title: string,
    description: string,
    buttonText: string,
  ) => void;
  onOpen?: () => void;
  onEdit?: () => void;
}) {
  const totalQty = stockOut.items.reduce((sum, line) => sum + line.qty, 0);
  const statusMeta = {
    PENDING: {
      label: "Menunggu",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    },
    SENT: {
      label: "Dikirim",
      className: "border-blue-200 bg-blue-50 text-blue-700",
    },
    RECEIVED: {
      label: "Diterima",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    },
    CANCELLED: {
      label: "Dibatalkan",
      className: "border-red-200 bg-red-50 text-red-700",
    },
  }[stockOut.status];

  return (
    <article className="flex h-full flex-col rounded-xl border border-border bg-card p-3 transition-shadow shadow-xs hover:shadow-sm">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-medium tracking-tight text-muted-foreground">
            {stockOut.number}
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold">
            {stockOut.note ?? "Tanpa catatan"}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
            statusMeta.className,
          )}
        >
          {statusMeta.label}
        </span>
      </div>

      {/* Semua barang dalam transaksi ini */}
      <ul className="mt-2 flex-1 space-y-1">
        {stockOut.items.map((line) => (
          <li
            key={line.id}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="truncate text-muted-foreground">
              {line.item.name}
            </span>
            <span className="shrink-0 font-medium tabular-nums">
              {line.qty} {line.item.unit}
            </span>
          </li>
        ))}
      </ul>

      {/* Meta + aksi */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2">
        <div className="min-w-0 text-[11px] text-muted-foreground">
          <p className="truncate">{stockOut.createdBy.name}</p>
          <p className="tabular-nums">
            {formatDate(stockOut.createdAt, "dd MMM yyyy")} ·{" "}
            {stockOut.items.length} barang · {totalQty} unit
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {onOpen && (
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label={`Lihat detail ${stockOut.number}`}
              onClick={onOpen}
            >
              <Eye className="size-3.5" />
            </Button>
          )}
          {onEdit && (
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              aria-label={`Ubah ${stockOut.number}`}
              onClick={onEdit}
            >
              <Pencil className="size-3.5" />
            </Button>
          )}
          <CardAction
            key={stockOut.id}
            stockOut={stockOut}
            canSent={canSent}
            onMove={(id, status) =>
              onMove(
                id,
                status,
                "Konfirmasi Barang Keluar",
                status === "SENT"
                  ? "Apakah Anda yakin ingin mengirim barang keluar ini?"
                  : "Apakah Anda yakin ingin menerima barang keluar ini? Stok barang akan berkurang.",
                status === "SENT" ? "Ya, kirim" : "Ya, terima",
              )
            }
          ></CardAction>
        </div>
      </div>
    </article>
  );
}
