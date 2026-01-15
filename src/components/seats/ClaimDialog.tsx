import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ClaimDialogProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmit: (payload: { claim_code: string; customer_wa?: string }) => Promise<void> | void;
  loading?: boolean;
};

export function ClaimDialog({ open, onOpenChange, onSubmit, loading }: ClaimDialogProps) {
  const [code, setCode] = React.useState("");
  const [wa, setWa] = React.useState("");

  const canSubmit = code.trim().length >= 6;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Klaim Hold</DialogTitle>
          <DialogDescription>
            Masukkan claim code untuk mengambil kembali kursi yang sedang di-hold.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="claim_code">Claim Code</Label>
            <Input
              id="claim_code"
              placeholder="C9F2-7KQ1"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer_wa">WhatsApp (opsional)</Label>
            <Input
              id="customer_wa"
              placeholder="08xxxxxxxxxx"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              inputMode="tel"
            />
          </div>
        </div>

        <DialogFooter className="mt-2">
          <Button
            disabled={!canSubmit || loading}
            onClick={() => onSubmit({ claim_code: code.trim().toUpperCase(), customer_wa: wa.trim() || undefined })}
          >
            {loading ? "Memproses..." : "Klaim"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
