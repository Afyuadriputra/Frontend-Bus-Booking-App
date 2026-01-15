import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type SeatSummaryBarProps = {
  selectedSeatCodes: string[];
  pricePerSeat: number;
  onOpenContact: () => void;
  holdUntilIso?: string | null;
  rightSlot?: React.ReactNode; // misalnya countdown
};

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

export function SeatSummaryBar({
  selectedSeatCodes,
  pricePerSeat,
  onOpenContact,
  rightSlot,
}: SeatSummaryBarProps) {
  const total = selectedSeatCodes.length * pricePerSeat;

  if (selectedSeatCodes.length === 0) return null;

  return (
    <div
      className={cn(
        "fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/80 backdrop-blur",
        "lg:static lg:border lg:rounded-xl lg:shadow-none"
      )}
    >
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-1">
              {selectedSeatCodes.slice(0, 6).map((c) => (
                <Badge key={c} variant="secondary">
                  {c}
                </Badge>
              ))}
              {selectedSeatCodes.length > 6 ? (
                <Badge variant="outline">+{selectedSeatCodes.length - 6}</Badge>
              ) : null}
            </div>

            <div className="mt-2 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Total
              </div>
              <div className="text-base font-semibold text-primary">
                {formatRupiah(total)}
              </div>
            </div>
          </div>

          <Separator orientation="vertical" className="h-10 hidden sm:block" />

          <div className="flex items-center gap-2">
            {rightSlot}
            <Button onClick={onOpenContact}>
              Isi Data
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
