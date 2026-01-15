import { Badge } from "@/components/ui/badge";

export function SeatLegend() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
        <span>Available</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span>Hold</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
        <span>Booked</span>
      </div>

      <Badge variant="secondary" className="ml-auto">
        Tap kursi untuk hold
      </Badge>
    </div>
  );
}
