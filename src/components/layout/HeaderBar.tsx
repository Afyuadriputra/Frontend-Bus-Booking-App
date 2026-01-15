import * as React from "react";
import { Button } from "@/components/ui/button";

type HeaderBarProps = {
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
};

export function HeaderBar({
  title = "Bus Booking",
  subtitle,
  rightSlot,
  onBack,
  backLabel = "Back",
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3">
        {onBack ? (
          <Button variant="ghost" size="sm" onClick={onBack}>
            {backLabel}
          </Button>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-semibold">{title}</div>
          {subtitle ? (
            <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
          ) : null}
        </div>

        {rightSlot ? <div className="flex items-center gap-2">{rightSlot}</div> : null}
      </div>
    </header>
  );
}
