import { ScrollArea } from "@/components/ui/scroll-area";
import type { SeatItem } from "@/api/types";
import { SeatButton } from "./SeatButton";

type SeatMapProps = {
  seats: SeatItem[];
  selectedCodes?: string[];
  onSeatClick: (code: string) => void;
};

/** Sort kode kursi agar A2 < A10 (natural sort) */
function naturalSeatSort(a: string, b: string) {
  const ax = a.match(/^([A-Za-z]+)?(\d+)?(.*)?$/);
  const bx = b.match(/^([A-Za-z]+)?(\d+)?(.*)?$/);
  const aPrefix = (ax?.[1] ?? "").toUpperCase();
  const bPrefix = (bx?.[1] ?? "").toUpperCase();
  if (aPrefix !== bPrefix) return aPrefix.localeCompare(bPrefix);

  const aNum = Number(ax?.[2] ?? 0);
  const bNum = Number(bx?.[2] ?? 0);
  if (aNum !== bNum) return aNum - bNum;

  return a.localeCompare(b);
}

export function SeatMap({ seats, selectedCodes = [], onSeatClick }: SeatMapProps) {
  const selected = new Set(selectedCodes);

  // Urutkan seat biar posisi stabil
  const sorted = [...seats].sort((x, y) => naturalSeatSort(x.code, y.code));

  // Layout bus 2-2: 4 kursi per baris (2 kiri, 2 kanan) + 1 kolom aisle
  const SEATS_PER_ROW = 4;

  // Chunk seats jadi rows
  const rows: SeatItem[][] = [];
  for (let i = 0; i < sorted.length; i += SEATS_PER_ROW) {
    rows.push(sorted.slice(i, i + SEATS_PER_ROW));
  }

  return (
    <div className="rounded-xl border border-border/60 bg-card/50">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="text-sm font-semibold">Pilih Kursi</div>
        <div className="text-xs text-muted-foreground">
          Layout: 2–2 (lorong tengah)
        </div>
      </div>

      <ScrollArea className="h-[480px] w-full">
        <div className="p-4">
          {/* “Front” label (driver side) */}
          <div className="mb-3 flex items-center justify-between">
            <div className="text-xs font-medium text-muted-foreground">
              Depan (Driver)
            </div>
            <div className="text-xs text-muted-foreground">
              Lorong Tengah
            </div>
          </div>

          {/* Bus frame */}
          <div className="rounded-2xl border border-border/60 bg-background/40 p-4">
            {/* Optional: steering/driver hint */}
            <div className="mb-4 flex items-center justify-end">
              <div className="rounded-lg border border-border bg-card/60 px-2 py-1 text-[11px] text-muted-foreground">
                🧑‍✈️ Driver
              </div>
            </div>

            {/* Rows */}
            <div className="space-y-2">
              {rows.map((row, idx) => {
                // row[0], row[1] = kiri; row[2], row[3] = kanan
                const L1 = row[0];
                const L2 = row[1];
                const R1 = row[2];
                const R2 = row[3];

                return (
                  <div
                    key={idx}
                    className="grid grid-cols-[1fr_1fr_36px_1fr_1fr] items-center gap-2"
                  >
                    {/* Left block */}
                    {L1 ? (
                      <SeatButton
                        key={L1.id}
                        code={L1.code}
                        status={L1.status}
                        selected={selected.has(L1.code)}
                        onClick={() => onSeatClick(L1.code)}
                      />
                    ) : (
                      <div />
                    )}

                    {L2 ? (
                      <SeatButton
                        key={L2.id}
                        code={L2.code}
                        status={L2.status}
                        selected={selected.has(L2.code)}
                        onClick={() => onSeatClick(L2.code)}
                      />
                    ) : (
                      <div />
                    )}

                    {/* Aisle */}
                    <div className="h-10 rounded-md border border-dashed border-border/70 bg-transparent" />

                    {/* Right block */}
                    {R1 ? (
                      <SeatButton
                        key={R1.id}
                        code={R1.code}
                        status={R1.status}
                        selected={selected.has(R1.code)}
                        onClick={() => onSeatClick(R1.code)}
                      />
                    ) : (
                      <div />
                    )}

                    {R2 ? (
                      <SeatButton
                        key={R2.id}
                        code={R2.code}
                        status={R2.status}
                        selected={selected.has(R2.code)}
                        onClick={() => onSeatClick(R2.code)}
                      />
                    ) : (
                      <div />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Rear label */}
            <div className="mt-4 flex items-center justify-between">
              <div className="text-xs font-medium text-muted-foreground">
                Belakang
              </div>
              <div className="text-[11px] text-muted-foreground">
                Tip: tap kursi untuk hold
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-md border border-border bg-card/50 px-2 py-1">
              <span className="h-2 w-2 rounded-full bg-muted-foreground/70" /> Available
            </span>
            <span className="inline-flex items-center gap-2 rounded-md border border-border bg-card/50 px-2 py-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Hold
            </span>
            <span className="inline-flex items-center gap-2 rounded-md border border-border bg-card/50 px-2 py-1">
              <span className="h-2 w-2 rounded-full bg-destructive/70" /> Booked
            </span>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
