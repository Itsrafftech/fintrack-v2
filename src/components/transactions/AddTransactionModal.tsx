"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, toDateInputValue } from "@/lib/utils";

type TxType = "expense" | "income";

export function AddTransactionModal({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<TxType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [date, setDate] = useState(toDateInputValue());
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = categories.filter(
    (c) => c.type === type || c.type === "both"
  );

  function resetForm() {
    setType("expense");
    setAmount("");
    setDescription("");
    setCategoryId("");
    setDate(toDateInputValue());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      toast.error("Masukkan nominal yang valid");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: numericAmount,
          type,
          description: description || null,
          categoryId: categoryId || null,
          date,
        }),
      });
      if (!res.ok) throw new Error();

      toast.success("Transaksi ditambahkan");
      resetForm();
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Gagal menambahkan transaksi");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="bg-zinc-900 text-white hover:bg-zinc-800" />}>
        <Plus className="mr-1 h-4 w-4" />
        Tambah transaksi
      </DialogTrigger>
      <DialogContent className="font-poppins sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Transaksi</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1">
            {(["expense", "income"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t);
                  setCategoryId("");
                }}
                className={cn(
                  "rounded-md py-1.5 text-xs font-medium transition-colors",
                  type === t
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-500 hover:text-zinc-900"
                )}
              >
                {t === "expense" ? "Pengeluaran" : "Pemasukan"}
              </button>
            ))}
          </div>

          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-400">
              Rp
            </span>
            <Input
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-9"
              required
            />
          </div>

          <Input
            type="text"
            placeholder="Keterangan (opsional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Select
            items={Object.fromEntries(filteredCategories.map((cat) => [cat.id, cat.name]))}
            value={categoryId}
            onValueChange={(value) => setCategoryId(value ?? "")}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {filteredCategories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />

          <Button
            type="submit"
            disabled={submitting}
            className="w-full bg-zinc-900 text-white hover:bg-zinc-800"
          >
            {submitting ? "Menyimpan..." : "Simpan Transaksi"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
