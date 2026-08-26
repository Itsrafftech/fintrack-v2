import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

interface SummaryCardsProps {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  incomeTrendPct?: number | null;
  expenseTrendPct?: number | null;
}

function TrendChip({ pct, positiveIsGood }: { pct: number; positiveIsGood: boolean }) {
  const isPositive = pct >= 0;
  const isGood = positiveIsGood ? isPositive : !isPositive;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-semibold",
        isGood ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      )}
    >
      {isPositive ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {Math.abs(pct).toFixed(0)}%
    </span>
  );
}

export function SummaryCards({
  totalIncome,
  totalExpense,
  balance,
  incomeTrendPct,
  expenseTrendPct,
}: SummaryCardsProps) {
  const cards = [
    {
      label: "Total Pemasukan",
      value: totalIncome,
      accent: "border-t-green-500",
      icon: TrendingUp,
      iconClass: "text-green-500 bg-green-50",
      trend: incomeTrendPct,
      positiveIsGood: true,
    },
    {
      label: "Total Pengeluaran",
      value: totalExpense,
      accent: "border-t-red-500",
      icon: TrendingDown,
      iconClass: "text-red-500 bg-red-50",
      trend: expenseTrendPct,
      positiveIsGood: false,
    },
    {
      label: "Saldo",
      value: balance,
      accent: "border-t-indigo-500",
      icon: Wallet,
      iconClass: "text-indigo-500 bg-indigo-50",
      trend: null,
      positiveIsGood: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className={cn(
            "rounded-xl border border-zinc-200 border-t-[3px] bg-white px-5 py-4 shadow-none",
            card.accent
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-400">
              {card.label}
            </span>
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full",
                card.iconClass
              )}
            >
              <card.icon className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-poppins text-xl font-semibold text-zinc-900">
              {formatCurrency(card.value)}
            </span>
            {typeof card.trend === "number" && (
              <TrendChip pct={card.trend} positiveIsGood={card.positiveIsGood} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
