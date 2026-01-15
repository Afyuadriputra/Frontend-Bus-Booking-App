import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { SeatStatus } from "@/api/types";

type SeatButtonProps = {
  code: string;
  status: SeatStatus;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  hint?: string;
};

function seatClasses(status: SeatStatus, selected?: boolean) {
  const base =
    "inline-flex h-11 w-11 items-center justify-center rounded-lg border text-xs font-medium transition active:scale-[0.98]";
  const byStatus: Record<SeatStatus, string> = {
    AVAILABLE: "border-border bg-muted hover:bg-primary/10 hover:border-primary/30",
    HOLD: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    BOOKED: "border-destructive/30 bg-destructive/10 text-destructive/80 opacity-60 cursor-not-allowed",
  };

  const sel = selected ? "ring-2 ring-primary/60 border-primary/60 bg-primary/15" : "";
  return cn(base, byStatus[status], sel);
}

export function SeatButton({
  code,
  status,
  selected,
  disabled,
  onClick,
  hint,
}: SeatButtonProps) {
  const isDisabled = disabled || status === "BOOKED";

  const label =
    hint ??
    (status === "AVAILABLE" ? "Tersedia" : status === "HOLD" ? "Sedang di-hold" : "Sudah BOOKED");

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={seatClasses(status, selected)}
            disabled={isDisabled}
            onClick={isDisabled ? undefined : onClick}
            aria-label={`Seat ${code} ${label}`}
          >
            {code}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-xs">
            <div className="font-medium">{code}</div>
            <div className="text-muted-foreground">{label}</div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
