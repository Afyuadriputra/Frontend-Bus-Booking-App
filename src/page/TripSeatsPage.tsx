import * as React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { SeatMap } from "@/components/seats/SeatMap";
import { SeatLegend } from "@/components/seats/SeatLegend";
import { SeatSummaryBar } from "@/components/seats/SeatSummaryBar";
import { ContactSheet } from "@/components/seats/ContactSheet";
import { ClaimDialog } from "@/components/seats/ClaimDialog";
import { HoldCountdown } from "@/components/seats/HoldCountdown";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { API, primeCsrfCookie, ApiHttpError } from "@/api/API";
import type { SeatItem, SeatMapData } from "@/api/types";

function maxHoldUntilIso(seats: SeatItem[], selectedCodes: string[]) {
  let max: string | null = null;
  const set = new Set(selectedCodes);
  for (const s of seats) {
    if (!set.has(s.code)) continue;
    if (!s.hold_until) continue;
    if (!max || new Date(s.hold_until).getTime() > new Date(max).getTime()) max = s.hold_until;
  }
  return max;
}

function formatIDR(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatDT(iso: string) {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

function normalizeWaNumber(x: string) {
  // keep digits only; convert 08xx -> 628xx
  let s = (x || "").replace(/\D/g, "");
  if (s.startsWith("0")) s = "62" + s.slice(1);
  return s;
}

function openWhatsApp(adminWa: string, message: string) {
  const wa = normalizeWaNumber(adminWa);
  if (!wa) return;
  const url = `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

export default function TripSeatsPage() {
  const nav = useNavigate();
  const params = useParams();
  const tripId = Number(params.tripId);

  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState<SeatMapData | null>(null);

  // UI state
  const [selectedCodes, setSelectedCodes] = React.useState<string[]>([]);
  const [contactOpen, setContactOpen] = React.useState(false);
  const [claimOpen, setClaimOpen] = React.useState(false);
  const [submittingContact, setSubmittingContact] = React.useState(false);
  const [submittingClaim, setSubmittingClaim] = React.useState(false);

  const refresh = React.useCallback(async () => {
    if (!tripId) return;
    setLoading(true);
    try {
      await primeCsrfCookie();
      const res = await API.seatMap(tripId);
      if (!res.ok) throw new Error(res.message);

      setData(res.data!);

      // keep only seats that still exist in map
      const setCodes = new Set(res.data!.seats.map((s) => s.code));
      setSelectedCodes((prev) => prev.filter((c) => setCodes.has(c)));
    } catch (e) {
      const msg = e instanceof ApiHttpError ? e.message : "Gagal memuat seat map.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const seats = data?.seats ?? [];
  const trip = data?.trip ?? null;

  const holdUntilIso = React.useMemo(
    () => maxHoldUntilIso(seats, selectedCodes),
    [seats, selectedCodes]
  );

  const openContactSafely = React.useCallback(() => {
    if (selectedCodes.length === 0) {
      toast.message("Pilih kursi dulu untuk melanjutkan.");
      return;
    }
    setContactOpen(true);
  }, [selectedCodes.length]);

  async function onSeatClick(code: string) {
    if (!trip) return;

    const seat = seats.find((s) => s.code === code);
    if (!seat) return;

    try {
      if (seat.status === "AVAILABLE") {
        const res = await API.holdSeat({ trip_id: trip.id, seat_code: code });
        if (!res.ok) {
          toast.error(res.message);
          await refresh();
          return;
        }

        toast.success(`Kursi ${code} berhasil di-hold`);
        setSelectedCodes((prev) => (prev.includes(code) ? prev : [...prev, code]));
        await refresh();
        return;
      }

      if (seat.status === "HOLD") {
        const res = await API.releaseSeat({ trip_id: trip.id, seat_code: code });
        if (!res.ok) {
          toast.error(res.message);
          await refresh();
          return;
        }

        toast.message(`Hold kursi ${code} dilepas`);
        setSelectedCodes((prev) => prev.filter((c) => c !== code));
        await refresh();
      }
    } catch (e) {
      const msg = e instanceof ApiHttpError ? e.message : "Gagal memproses aksi kursi.";
      toast.error(msg);
      await refresh();
    }
  }

  async function submitContact(payload: { customer_name: string; customer_wa: string }) {
    if (!trip) return;
    setSubmittingContact(true);

    try {
      const res = await API.attachContact({
        trip_id: trip.id,
        customer_name: payload.customer_name,
        customer_wa: payload.customer_wa,
      });

      if (!res.ok) {
        toast.error(res.message);
        return;
      }

      // data dari backend versi B:
      // claim_code, seat_codes, hold_until, admin_wa
      const claimCode = res.data?.claim_code ?? "-";
      const seatCodes = (res.data?.seat_codes ?? selectedCodes).join(", ");
      const adminWa = res.data?.admin_wa || trip.admin_wa;

      toast.success("Data tersimpan. Mengarahkan ke WhatsApp admin...");

      setContactOpen(false);
      await refresh();

      if (!adminWa) {
        toast.message("Nomor admin belum diatur. Hubungi admin secara manual.");
        return;
      }

      const message = [
        "Halo Admin, saya ingin booking bus.",
        "",
        `Nama: ${payload.customer_name}`,
        `WA: ${payload.customer_wa}`,
        `Trip: ${trip.route_from} → ${trip.route_to}`,
        `Jadwal: ${formatDT(trip.depart_at)}`,
        `Kursi: ${seatCodes}`,
        `Claim Code (recovery): ${claimCode}`,
        "",
        "Mohon dibuatkan KODE BOOKING FINAL. Terima kasih.",
      ].join("\n");

      // delay kecil supaya UX halus (modal tutup + toast tampil)
      setTimeout(() => openWhatsApp(adminWa, message), 400);
    } finally {
      setSubmittingContact(false);
    }
  }

  async function submitClaim(payload: { claim_code: string; customer_wa?: string }) {
    if (!tripId) return;
    setSubmittingClaim(true);

    try {
      const res = await API.claimHold({
        trip_id: tripId,
        claim_code: payload.claim_code,
        customer_wa: payload.customer_wa,
      });

      if (!res.ok) {
        toast.error(res.message);
        return;
      }

      toast.success("Hold berhasil di-claim.");
      setClaimOpen(false);

      await refresh();
      const claimed = res.data?.seat_codes ?? [];
      if (claimed.length) setSelectedCodes(claimed);
    } finally {
      setSubmittingClaim(false);
    }
  }

  return (
    <AppShell
      title={trip ? trip.title : "Trip"}
      subtitle={trip ? `${trip.route_from} → ${trip.route_to}` : "Memuat..."}
      rightSlot={
        <div className="flex items-center gap-2">
          {/* Desktop countdown di header; mobile countdown ada di summary bar */}
          <div className="hidden md:block">
            {holdUntilIso ? <HoldCountdown holdUntilIso={holdUntilIso} compact onExpired={refresh} /> : null}
          </div>

          <Button variant="secondary" size="sm" onClick={() => setClaimOpen(true)}>
            Klaim
          </Button>

          <Button variant="ghost" size="sm" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      }
    >
      {/* padding bawah agar konten tidak ketutup sticky bar di mobile */}
      <div className="pb-24 lg:pb-0">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-6">
          {/* SIDEBAR */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="border-border/60 bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Info Trip</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {trip ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-muted-foreground">Tipe</div>
                      <div className="text-right font-medium">{trip.bus_type}</div>

                      <div className="text-muted-foreground">Berangkat</div>
                      <div className="text-right font-medium">{formatDT(trip.depart_at)}</div>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                      <div className="text-muted-foreground">Harga/kursi</div>
                      <div className="font-semibold text-primary">{formatIDR(trip.price)}</div>
                    </div>
                  </>
                ) : (
                  <div className="text-muted-foreground">Memuat…</div>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Petunjuk</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <SeatLegend />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Tap kursi untuk hold sementara. Jika waktu habis, kursi otomatis dilepas.
                </p>
              </CardContent>
            </Card>

            {/* DESKTOP SUMMARY PANEL */}
            <div className="hidden lg:block">
              <SeatSummaryBar
                selectedSeatCodes={selectedCodes}
                pricePerSeat={trip?.price ?? 0}
                onOpenContact={openContactSafely}
                rightSlot={holdUntilIso ? <HoldCountdown holdUntilIso={holdUntilIso} /> : null}
              />
            </div>

            <Button variant="ghost" className="w-full justify-start" onClick={() => nav("/trips")}>
              ← Kembali ke daftar trip
            </Button>
          </aside>

          {/* MAIN */}
          <section className="space-y-4 lg:space-y-6">
            {/* Mobile header ringkas */}
            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-card/50 px-4 py-3 lg:hidden">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">
                  {trip?.route_from} → {trip?.route_to}
                </div>
                <div className="text-xs text-muted-foreground">
                  {trip ? formatDT(trip.depart_at) : "Memuat..."}
                </div>
              </div>
              {holdUntilIso ? <HoldCountdown holdUntilIso={holdUntilIso} compact onExpired={refresh} /> : null}
            </div>

            {loading && !data ? (
              <div className="rounded-xl border border-border p-6 text-sm text-muted-foreground">
                Memuat seat map…
              </div>
            ) : data ? (
              <SeatMap seats={data.seats} selectedCodes={selectedCodes} onSeatClick={onSeatClick} />
            ) : (
              <div className="rounded-xl border border-border p-6 text-sm text-muted-foreground">
                Seat map tidak tersedia.
              </div>
            )}

            {/* MOBILE sticky summary */}
            <div className="lg:hidden">
              <SeatSummaryBar
                selectedSeatCodes={selectedCodes}
                pricePerSeat={trip?.price ?? 0}
                onOpenContact={openContactSafely}
                rightSlot={holdUntilIso ? <HoldCountdown holdUntilIso={holdUntilIso} compact /> : null}
              />
            </div>
          </section>
        </div>
      </div>

      {/* Contact modal (center) */}
      <ContactSheet
        open={contactOpen}
        onOpenChange={setContactOpen}
        onSubmit={submitContact}
        loading={submittingContact}
      />

      {/* Claim dialog */}
      <ClaimDialog
        open={claimOpen}
        onOpenChange={setClaimOpen}
        onSubmit={submitClaim}
        loading={submittingClaim}
      />
    </AppShell>
  );
}
