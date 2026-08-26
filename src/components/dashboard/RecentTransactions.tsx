"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Category, Transaction } from "@prisma/client";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export type TransactionWithCategory = Transaction & { category: Category | null };

export function RecentTransactions({
  transactions,
}: {
  transactions: TransactionWithCategory[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus transaksi");
      toast.success("Transaksi dihapus");
      startTransition(() => router.refresh());
    } catch {
      toast.error("Gagal menghapus transaksi");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-none">
      <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
        <h3 className="font-poppins text-sm font-semibold text-zinc-900">
          Transaksi Terbaru
        </h3>
        <Link
          href="/transactions"
          className="text-xs font-medium text-indigo-500 hover:text-indigo-600"
        >
          Lihat semua →
        </Link>
      </div>

      {transactions.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-zinc-400">
          Belum ada transaksi
        </p>
      ) : (
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <tbody>
            {transactions.map((tx) => (
              <tr
                key={tx.id}
                className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50"
              >
                <td className="px-5 py-3">
                  <p className="font-medium text-zinc-900">
                    {tx.description || tx.category?.name || "Tanpa keterangan"}
                  </p>
                  <p className="text-xs text-zinc-400">{formatDate(tx.date)}</p>
                </td>
                <td className="hidden px-3 py-3 md:table-cell">
                  {tx.category && (
                    <span
                      className="rounded-full px-2 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: `${tx.category.color}1a`,
                        color: tx.category.color,
                      }}
                    >
                      {tx.category.name}
                    </span>
                  )}
                </td>
                <td
                  className={cn(
                    "px-3 py-3 text-right font-semibold whitespace-nowrap",
                    tx.type === "income" ? "text-green-500" : "text-red-500"
                  )}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount)}
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => handleDelete(tx.id)}
                    disabled={isPending && deletingId === tx.id}
                    className="text-zinc-300 hover:text-red-500 disabled:opacity-50"
                    aria-label="Hapus transaksi"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  );
}
