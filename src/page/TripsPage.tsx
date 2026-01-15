import * as React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { TripCard } from "@/components/trips/TripCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

import { API, primeCsrfCookie, ApiHttpError } from "@/api/API";
import type { Trip } from "@/api/types";

import { motion, useReducedMotion } from "framer-motion";

function normalizeText(s: string) {
  return s
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // remove diacritics
    .replace(/\s+/g, " ");
}

/**
 * Ambil teks pencarian dari object Trip secara defensif.
 * Ini ngambil semua value string/number dari object (deep),
 * jadi tidak tergantung nama field DB.
 */
function getTripSearchText(trip: unknown): string {
  const out: string[] = [];
  const seen = new Set<unknown>();

  const walk = (v: unknown) => {
    if (v == null) return;
    if (seen.has(v)) return;

    const t = typeof v;
    if (t === "string" || t === "number" || t === "boolean") {
      out.push(String(v));
      return;
    }

    if (Array.isArray(v)) {
      seen.add(v);
      for (const x of v) walk(x);
      return;
    }

    if (t === "object") {
      seen.add(v);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const obj = v as any;
      for (const key of Object.keys(obj)) {
        // skip field yang jelas bukan buat search (opsional)
        if (key === "id" || key === "createdAt" || key === "updatedAt") continue;
        walk(obj[key]);
      }
    }
  };

  walk(trip);
  return normalizeText(out.join(" "));
}

export default function TripsPage() {
  const nav = useNavigate();
  const [loading, setLoading] = React.useState(true);
  const [trips, setTrips] = React.useState<Trip[]>([]);
  const [err, setErr] = React.useState<string | null>(null);

  // UX state
  const [q, setQ] = React.useState("");
  const [onlyAvailable, setOnlyAvailable] = React.useState(false);

  const reduceMotion = useReducedMotion();
  const ease = "easeOut" as const;

  const load = React.useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      await primeCsrfCookie();
      const res = await API.tripsList();
      setTrips(res.trips);
    } catch (e) {
      const msg = e instanceof ApiHttpError ? e.message : "Gagal memuat daftar trip.";
      setErr(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  // Build searchable index untuk semua trip (biar cepat & konsisten)
  const searchable = React.useMemo(() => {
    return trips.map((t) => ({
      trip: t,
      searchText: getTripSearchText(t),
    }));
  }, [trips]);

  const filteredTrips = React.useMemo(() => {
    const query = normalizeText(q);
    const tokens = query ? query.split(" ").filter(Boolean) : [];

    let list = searchable;

    if (tokens.length) {
      // match semua token (AND)
      list = list.filter((x) => tokens.every((tok) => x.searchText.includes(tok)));
    }

    if (onlyAvailable) {
      list = list.filter((x: any) => {
        const t: any = x.trip;
        // dukung beberapa field umum. Kalau tidak ada, fallback true (jangan menghilangkan data).
        if (typeof t?.seatsAvailable === "number") return t.seatsAvailable > 0;
        if (typeof t?.remainingSeats === "number") return t.remainingSeats > 0;
        if (typeof t?.availableSeats === "number") return t.availableSeats > 0;
        if (typeof t?.available === "boolean") return t.available;
        return true;
      });
    }

    return list.map((x) => x.trip);
  }, [searchable, q, onlyAvailable]);

  const total = trips.length;
  const showing = filteredTrips.length;


  return (
    <AppShell
      title="Bus Booking"
      subtitle="Pilih jadwal, lalu pilih kursi"
      rightSlot={
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => nav("/")}>
            Kembali
          </Button>

          <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
            Refresh
          </Button>

        </div>
      }
    >
      {/* Tools: Search + filter */}
      <div className="sticky top-[72px] z-30 -mx-4 mb-4 border-b border-border bg-background/80 px-4 py-3 backdrop-blur">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <div className="w-full md:w-[420px]">
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari rute/kota/bus/jam (contoh: 'jakarta bandung 07:00')"
                  className="h-10"
                />
                <div className="mt-1 text-[11px] text-muted-foreground">
                  Tip: kamu bisa ketik beberapa kata, sistem akan cocokkan semuanya.
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={onlyAvailable ? "default" : "secondary"}
                  size="sm"
                  onClick={() => setOnlyAvailable((v) => !v)}
                  className="h-10"
                >
                  {onlyAvailable ? "Tersedia saja ✓" : "Filter: tersedia"}
                </Button>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQ("");
                    setOnlyAvailable(false);
                  }}
                  className="h-10"
                  disabled={!q && !onlyAvailable}
                >
                  Reset
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">{showing} tampil</Badge>
                <span className="hidden sm:inline">dari</span>
                <Badge variant="outline" className="hidden sm:inline-flex">
                  {total} trip
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      ) : err ? (
        <div className="rounded-2xl border border-border bg-card/50 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold">Terjadi masalah</div>
              <div className="mt-1 text-sm text-muted-foreground">{err}</div>
            </div>
            <Badge variant="outline">Error</Badge>
          </div>

          <Separator className="my-4" />

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button onClick={load} disabled={loading}>
              Coba Lagi
            </Button>
            <Button variant="secondary" onClick={() => nav("/")}>
              Kembali
            </Button>
          </div>
        </div>
      ) : total === 0 ? (
        <div className="rounded-2xl border border-border bg-card/50 p-8 text-center">
          <div className="mx-auto max-w-md">
            <div className="text-base font-semibold">Belum ada trip</div>
            <div className="mt-1 text-sm text-muted-foreground">
              Admin belum menambahkan jadwal. Coba refresh beberapa saat lagi.
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button onClick={load}>Refresh</Button>
              <Button variant="secondary" onClick={() => nav("/")}>
                Kembali ke Home
              </Button>
            </div>
          </div>
        </div>
      ) : showing === 0 ? (
        <div className="rounded-2xl border border-border bg-card/50 p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-base font-semibold">Tidak ada hasil</div>
              <div className="mt-1 text-sm text-muted-foreground">
                Kata kunci tidak ditemukan. Coba ketik sebagian (misal “band”, “jak”, “07”) atau reset filter.
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                setQ("");
                setOnlyAvailable(false);
              }}
            >
              Reset
            </Button>
          </div>

          <div className="mt-4 text-xs text-muted-foreground">
            Debug cepat: pastikan trip card memang menampilkan data yang kamu cari (misal nama kota/rute/jam).
          </div>
        </div>
      ) : (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease }}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredTrips.map((t) => (
            <motion.div
              key={t.id}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
            >
              <TripCard trip={t} onSelect={(id) => nav(`/trips/${id}`)} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </AppShell>
  );
}
