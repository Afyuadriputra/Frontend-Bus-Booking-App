import * as React from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { API, ApiHttpError } from "@/api/API";

export default function AdminPage() {
  const [tripId, setTripId] = React.useState("");
  const [seatCodes, setSeatCodes] = React.useState(""); // "A1,A2"
  const [adminKey, setAdminKey] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function confirm() {
    const t = Number(tripId);
    if (!t) {
      toast.error("trip_id wajib diisi.");
      return;
    }
    const codes = seatCodes
      .split(",")
      .map((x) => x.trim().toUpperCase())
      .filter(Boolean);

    if (!codes.length) {
      toast.error("seat_codes wajib diisi (contoh: A1,A2).");
      return;
    }

    setLoading(true);
    try {
      const res = await API.adminConfirmBooked(
        { trip_id: t, seat_codes: codes },
        adminKey || undefined
      );

      if (!res.ok) {
        toast.error(res.message);
        return;
      }

      toast.success(`BOOKED: ${codes.join(", ")}`);
    } catch (e) {
      const msg =
        e instanceof ApiHttpError ? e.message : "Gagal confirm booked.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Admin" subtitle="Confirm BOOKED (MVP)">
      <Card className="max-w-xl border-border/60 bg-card/50">
        <CardHeader>
          <CardTitle className="text-base">Konfirmasi BOOKED</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="trip_id">Trip ID</Label>
            <Input
              id="trip_id"
              placeholder="contoh: 1"
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              inputMode="numeric"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="seat_codes">Seat Codes</Label>
            <Input
              id="seat_codes"
              placeholder="contoh: A1,A2,B1"
              value={seatCodes}
              onChange={(e) => setSeatCodes(e.target.value)}
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="admin_key">Admin API Key (opsional jika staff login)</Label>
            <Input
              id="admin_key"
              placeholder="X-ADMIN-KEY"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              type="password"
            />
          </div>

          <Button className="w-full" onClick={confirm} disabled={loading}>
            {loading ? "Memproses..." : "Confirm BOOKED"}
          </Button>

          <div className="text-xs text-muted-foreground">
            Endpoint: <span className="font-mono">POST /api/admin/confirm-booked/</span>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
