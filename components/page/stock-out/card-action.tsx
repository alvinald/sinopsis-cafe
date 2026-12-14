import { Button } from "@/components/ui/button";
import { StockOut, StockOutStatus } from "@/lib/types/stock-out-types";
import { Send } from "lucide-react";

export default function CardAction({
  stockOut,
  canSent,
  onMove,
}: {
  stockOut: StockOut;
  canSent: boolean;
  onMove: (id: string, status: StockOutStatus) => void;
}) {
  const getButtonLabel = (status: string) => {
    if (status === "PENDING") {
      return "Kirim";
    } else if (status === "SENT") {
      return "Terima";
    }
    return "";
  };
  if ((stockOut.status === "PENDING" && canSent) || stockOut.status === "SENT") {
    return (
      <Button
        type="button"
        size="xs"
        className="bg-blue-600 text-white hover:bg-blue-700"
        onClick={(e) => {
          e.stopPropagation();
          if (stockOut.status === "PENDING") {
            onMove(stockOut.id, "SENT");
          } else if (stockOut.status === "SENT") {
            onMove(stockOut.id, "RECEIVED");
          }
        }}
      >
        <Send className="size-3.5" />

        {getButtonLabel(stockOut.status)}
      </Button>
    );
  }

  return null;
}
