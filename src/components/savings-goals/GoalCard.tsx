"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { SavingsGoal } from "@prisma/client";
import { DynamicIcon } from "@/components/DynamicIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, formatDate } from "@/lib/utils";

export function GoalCard({ goal }: { goal: SavingsGoal }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const pct = goal.targetAmount > 0
    ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
    : 0;
  const color = goal.color || "#6366f1";

  async function handleAddProgress() {
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Masukkan nominal yang valid");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/savings-goals/${goal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentAmount: goal.currentAmount + value }),
      });
      if (!res.ok) throw new Error();
      toast.success("Progress ditambahkan");
      setAmount("");
      setAdding(false);
      router.refresh();
    } catch {
      toast.error("Gagal menambah progress");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/savings-goals/${goal.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Goal dihapus");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus goal");
      setDeleting(false);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${color}1a`, color }}
          >
            <DynamicIcon name={goal.icon} className="h-5 w-5" />
          </span>
          <div>
            <p className="font-poppins text-sm font-semibold text-zinc-900">
              {goal.name}
            </p>
            {goal.targetDate && (
              <p className="text-xs text-zinc-400">
                Target: {formatDate(goal.targetDate)}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-zinc-300 hover:text-red-500 disabled:opacity-50"
          aria-label="Hapus goal"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-zinc-500">
            {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
          </span>
          <span className="font-semibold text-zinc-700">{pct.toFixed(0)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full"
            style={{
              width: `${pct}%`,
              backgroundImage: `linear-gradient(90deg, ${color}99, ${color})`,
            }}
          />
        </div>
      </div>

      {adding ? (
        <div className="mt-3 flex gap-2">
          <Input
            type="number"
            placeholder="Rp 0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="h-8 text-xs"
            autoFocus
          />
          <Button
            size="sm"
            className="h-8 bg-zinc-900 text-xs text-white hover:bg-zinc-800"
            onClick={handleAddProgress}
            disabled={submitting}
          >
            Simpan
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs"
            onClick={() => setAdding(false)}
          >
            Batal
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="outline"
          className="mt-3 w-full text-xs"
          onClick={() => setAdding(true)}
        >
          Tambah progress
        </Button>
      )}
    </div>
  );
}
