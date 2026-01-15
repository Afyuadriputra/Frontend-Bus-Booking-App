import * as React from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Trip } from "@/api/types";

type TripCardProps = {
  trip: Trip;
  onSelect: (tripId: number) => void;
};

function formatRupiah(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

function busTypeLabel(t: Trip["bus_type"]) {
  switch (t) {
    case "EKONOMI":
      return "Ekonomi";
    case "EXEC":
      return "Executive";
    case "SLEEPER":
      return "Sleeper";
    default:
      return t;
  }
}

export function TripCard({ trip, onSelect }: TripCardProps) {
  const [imgError, setImgError] = React.useState(false);
  const hasImg = Boolean(trip.bus_image_url) && !imgError;

  return (
    <Card className="group overflow-hidden border-border/60 bg-card/60 backdrop-blur transition hover:border-primary/30 hover:bg-card/70 hover:shadow-sm">
      {/* Cover Image */}
      <div className="relative aspect-[16/9] w-full bg-muted">
        {hasImg ? (
          <img
            src={trip.bus_image_url}
            alt={`Bus ${trip.title}`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-xs text-muted-foreground">Tidak ada gambar bus</div>
          </div>
        )}

        {/* Dark gradient for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        {/* Badge: bus type */}
        <div className="absolute left-3 top-3">
          <Badge variant="secondary" className="bg-background/75 backdrop-blur">
            {busTypeLabel(trip.bus_type)}
          </Badge>
        </div>

        {/* Route chip */}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs text-white/90 backdrop-blur">
            <span className="truncate">
              {trip.route_from} <span className="opacity-70">→</span> {trip.route_to}
            </span>
            <span className="shrink-0 opacity-80">{formatDateTime(trip.depart_at)}</span>
          </div>
        </div>
      </div>

      <CardHeader className="space-y-2">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="line-clamp-2 text-base leading-snug">
            {trip.title}
          </CardTitle>

          {/* Small info badge for capacity (scan friendly) */}
          <Badge variant="outline" className="shrink-0">
            {trip.capacity_total} kursi
          </Badge>
        </div>

        {/* Support text: helps users decide quickly */}
        <div className="text-xs text-muted-foreground">
          Pilih jadwal, lalu lanjut pilih kursi di seat map.
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        <div className="flex items-end justify-between gap-3">
          <div className="text-lg font-semibold text-primary">{formatRupiah(trip.price)}</div>
          {/* Optional: show admin WA indicator if you ever want */}
          {/* {trip.admin_wa ? <span className="text-[11px] text-muted-foreground">WA tersedia</span> : null} */}
        </div>

        {/* Tiny reassurance row */}
        <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
          <span className="rounded-md border border-border bg-background/40 px-2 py-1">
            ⏱️ Hold 10 menit
          </span>
          <span className="rounded-md border border-border bg-background/40 px-2 py-1">
            🎟️ Claim code
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Button
          className="w-full transition group-hover:shadow-sm"
          onClick={() => onSelect(trip.id)}
        >
          Pilih Kursi
        </Button>
      </CardFooter>
    </Card>
  );
}
