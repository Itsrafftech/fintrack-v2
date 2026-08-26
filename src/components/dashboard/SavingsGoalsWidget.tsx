"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { SavingsGoal } from "@prisma/client";
import { DynamicIcon } from "@/components/DynamicIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";

function GoalRow({ goal }: { goal: SavingsGoal }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: `${color}1a`, color }}
        >
          <DynamicIcon name={goal.icon} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-zinc-900">{goal.name}</p>
            <p className="shrink-0 text-xs font-semibold text-zinc-500">
              {pct.toFixed(0)}%
            </p>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pct}%`,
                backgroundImage: `linear-gradient(90deg, ${color}99, ${color})`,
              }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-zinc-400">
            <span>
              {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
            </span>
            <button
              onClick={() => setAdding((v) => !v)}
              className="font-medium text-indigo-500 hover:text-indigo-600"
            >
              Tambah progress
            </button>
          </div>
          {adding && (
            <div className="mt-2 flex gap-2">
              <Input
                type="number"
                placeholder="Rp 0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-8 text-xs"
              />
              <Button
                size="sm"
                className="h-8 bg-zinc-900 text-xs text-white hover:bg-zinc-800"
                onClick={handleAddProgress}
                disabled={submitting}
              >
                Simpan
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SavingsGoalsWidget({ goals }: { goals: SavingsGoal[] }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
      <div className="flex items-center justify-between">
        <h3 className="font-poppins text-sm font-semibold text-zinc-900">
          Savings Goals
        </h3>
        <Link
          href="/savings-goals"
          className="text-xs font-medium text-indigo-500 hover:text-indigo-600"
        >
          Lihat semua →
        </Link>
      </div>

      {goals.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-400">Belum ada goal</p>
      ) : (
        <div className="divide-y divide-zinc-50">
          {goals.map((goal) => (
            <GoalRow key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  );
}
