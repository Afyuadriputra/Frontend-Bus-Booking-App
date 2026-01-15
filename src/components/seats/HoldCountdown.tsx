import * as React from "react";
import { cn } from "@/lib/utils";

type HoldCountdownProps = {
  holdUntilIso: string | null;
  onExpired?: () => void;
  compact?: boolean; // untuk header
};

function msLeft(iso: string) {
  return new Date(iso).getTime() - Date.now();
}

function formatMMSS(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function HoldCountdown({ holdUntilIso, onExpired, compact }: HoldCountdownProps) {
  const [left, setLeft] = React.useState<number>(() => (holdUntilIso ? msLeft(holdUntilIso) : 0));

  React.useEffect(() => {
    if (!holdUntilIso) return;
    let raf: number | null = null;
    const t = window.setInterval(() => {
      const v = msLeft(holdUntilIso);
      setLeft(v);
      if (v <= 0) {
        window.clearInterval(t);
        onExpired?.();
      }
    }, 500);

    return () => {
      window.clearInterval(t);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [holdUntilIso, onExpired]);

  if (!holdUntilIso) return null;

  const seconds = Math.max(0, Math.floor(left / 1000));
  const danger = seconds <= 120; // <2 menit
  const label = formatMMSS(seconds);

  return (
    <div
      className={cn(
        "rounded-lg border px-3 py-2",
        danger ? "border-destructive/40 bg-destructive/10" : "border-border/60 bg-muted/40",
        compact ? "py-1.5 px-2" : ""
      )}
    >
      <div className={cn("text-[10px] uppercase tracking-wide text-muted-foreground", compact ? "hidden sm:block" : "")}>
        Kursi di-hold
      </div>
      <div className={cn("font-semibold tabular-nums", danger ? "text-destructive" : "text-foreground")}>
        {label}
      </div>
    </div>
  );
}
