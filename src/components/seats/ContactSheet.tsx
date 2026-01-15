import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ContactSheetProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (payload: { customer_name: string; customer_wa: string }) => Promise<void> | void;
  loading?: boolean;
};

export function ContactSheet({ open, onOpenChange, onSubmit, loading }: ContactSheetProps) {
  const [name, setName] = React.useState("");
  const [wa, setWa] = React.useState("");

  const canSubmit = name.trim().length >= 2 && wa.trim().length >= 8;

  React.useEffect(() => {
    if (!open) return;
    // optional: fokus UX — biarkan input tetap (tidak reset) supaya user tidak kehilangan progress
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Isi Data Penumpang</DialogTitle>
          <DialogDescription>
            Kursi kamu sedang di-hold. Isi data untuk mendapatkan claim code.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer_name">Nama</Label>
            <Input
              id="customer_name"
              placeholder="Nama lengkap"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer_wa">WhatsApp</Label>
            <Input
              id="customer_wa"
              placeholder="08xxxxxxxxxx"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              inputMode="tel"
              autoComplete="tel"
            />
            <p className="text-xs text-muted-foreground">
              Opsional untuk verifikasi claim.
            </p>
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button
            className="w-full sm:w-auto"
            disabled={!canSubmit || loading}
            onClick={() => onSubmit({ customer_name: name.trim(), customer_wa: wa.trim() })}
          >
            {loading ? "Menyimpan..." : "Simpan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
