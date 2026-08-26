"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { DynamicIcon } from "@/components/DynamicIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const ICON_OPTIONS = [
  "PiggyBank",
  "Plane",
  "Home",
  "Car",
  "GraduationCap",
  "Smartphone",
  "Laptop",
  "HeartPulse",
  "ShoppingBag",
];

const COLOR_OPTIONS = [
  "#6366f1",
  "#f97316",
  "#22c55e",
  "#ec4899",
  "#3b82f6",
  "#f59e0b",
];

export function AddGoalModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [icon, setIcon] = useState(ICON_OPTIONS[0]);
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [submitting, setSubmitting] = useState(false);

  function resetForm() {
    setName("");
    setTargetAmount("");
    setTargetDate("");
    setIcon(ICON_OPTIONS[0]);
    setColor(COLOR_OPTIONS[0]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(targetAmount);
    if (!name.trim()) {
      toast.error("Nama goal wajib diisi");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      toast.error("Masukkan target nominal yang valid");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/savings-goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          targetAmount: numericAmount,
          targetDate: targetDate || null,
          icon,
          color,
        }),
      });
      if (!res.ok) throw new Error();

      toast.success("Goal baru ditambahkan");
      resetForm();
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Gagal menambahkan goal");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="bg-zinc-900 text-white hover:bg-zinc-800" />}>
        <Plus className="mr-1 h-4 w-4" />
        Tambah goal baru
      </DialogTrigger>
      <DialogContent className="font-poppins sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Goal Baru</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="goal-name" className="mb-1.5 text-xs text-zinc-500">
              Nama goal
            </Label>
            <Input
              id="goal-name"
              placeholder="Dana Darurat"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="goal-target" className="mb-1.5 text-xs text-zinc-500">
              Target nominal
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-400">
                Rp
              </span>
              <Input
                id="goal-target"
                type="number"
                inputMode="numeric"
                placeholder="0"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className="pl-9"
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="goal-date" className="mb-1.5 text-xs text-zinc-500">
              Target tanggal (opsional)
            </Label>
            <Input
              id="goal-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>

          <div>
            <Label className="mb-1.5 text-xs text-zinc-500">Ikon</Label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setIcon(opt)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
                    icon === opt
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                  )}
                >
                  <DynamicIcon name={opt} className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="mb-1.5 text-xs text-zinc-500">Warna</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setColor(opt)}
                  className={cn(
                    "h-7 w-7 rounded-full ring-offset-2 transition-all",
                    color === opt ? "ring-2 ring-zinc-900" : ""
                  )}
                  style={{ backgroundColor: opt }}
                />
              ))}
            </div>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-zinc-900 text-white hover:bg-zinc-800"
          >
            {submitting ? "Menyimpan..." : "Simpan Goal"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
