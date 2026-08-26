import { cn, formatCurrency } from "@/lib/utils";
import type { MonthlyDatum } from "@/components/dashboard/MonthlyBarChart";

export function MonthlyComparisonTable({ data }: { data: MonthlyDatum[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-none">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-100 text-left text-xs uppercase tracking-wide text-zinc-400">
            <th className="px-5 py-3 font-medium">Bulan</th>
            <th className="px-3 py-3 text-right font-medium">Pemasukan</th>
            <th className="px-3 py-3 text-right font-medium">Pengeluaran</th>
            <th className="px-5 py-3 text-right font-medium">Selisih</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const net = row.income - row.expense;
            return (
              <tr
                key={row.month}
                className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50"
              >
                <td className="px-5 py-2.5 font-medium text-zinc-900">{row.month}</td>
                <td className="px-3 py-2.5 text-right text-green-500">
                  {formatCurrency(row.income)}
                </td>
                <td className="px-3 py-2.5 text-right text-red-500">
                  {formatCurrency(row.expense)}
                </td>
                <td
                  className={cn(
                    "px-5 py-2.5 text-right font-semibold",
                    net >= 0 ? "text-indigo-500" : "text-red-500"
                  )}
                >
                  {formatCurrency(net)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
