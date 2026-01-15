import * as React from "react";
import { HeaderBar } from "./HeaderBar";

type AppShellProps = {
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
};

export function AppShell({ title, subtitle, rightSlot, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <HeaderBar title={title} subtitle={subtitle} rightSlot={rightSlot} />

      <main className="mx-auto w-full max-w-7xl px-4 py-6">
        {children}
      </main>
    </div>
  );
}
