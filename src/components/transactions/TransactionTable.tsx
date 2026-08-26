"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { TransactionWithCategory } from "@/components/dashboard/RecentTransactions";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

const PAGE_SIZE = 10;

export function TransactionTable({
  transactions,
}: {
  transactions: TransactionWithCategory[];
}) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(transactions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = transactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success("Transaksi dihapus");
      router.refresh();
    } catch {
      toast.error("Gagal menghapus transaksi");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-none">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-100 text-left text-xs uppercase tracking-wide text-zinc-400">
              <th className="px-5 py-3 font-medium">Description</th>
              <th className="hidden px-3 py-3 font-medium md:table-cell">Category</th>
              <th className="hidden px-3 py-3 font-medium md:table-cell">Date</th>
              <th className="px-3 py-3 text-right font-medium">Amount</th>
              <th className="px-5 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-zinc-400">
                  Tidak ada transaksi
                </td>
              </tr>
            ) : (
              pageItems.map((tx) => (
                <tr
                  key={tx.id}
                  className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50"
                >
                  <td className="px-5 py-3 font-medium text-zinc-900">
                    {tx.description || "Tanpa keterangan"}
                  </td>
                  <td className="hidden px-3 py-3 md:table-cell">
                    {tx.category ? (
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: `${tx.category.color}1a`,
                          color: tx.category.color,
                        }}
                      >
                        {tx.category.name}
                      </span>
                    ) : (
                      <span className="text-xs text-zinc-400">—</span>
                    )}
                  </td>
                  <td className="hidden whitespace-nowrap px-3 py-3 text-zinc-500 md:table-cell">
                    {formatDate(tx.date)}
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
                      disabled={deletingId === tx.id}
                      className="text-zinc-300 hover:text-red-500 disabled:opacity-50"
                      aria-label="Hapus transaksi"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zinc-100 px-5 py-3">
          <p className="text-xs text-zinc-400">
            Halaman {currentPage} dari {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
