"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";

export interface MonthlyDatum {
  month: string;
  income: number;
  expense: number;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; dataKey: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="font-poppins rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-sm">
      <p className="mb-1 text-xs font-medium text-zinc-500">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-sm font-semibold text-zinc-900">
          <span
            className={
              entry.dataKey === "income" ? "text-green-500" : "text-red-500"
            }
          >
            {entry.dataKey === "income" ? "Pemasukan" : "Pengeluaran"}:{" "}
          </span>
          {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

export function MonthlyBarChart({ data }: { data: MonthlyDatum[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#a1a1aa" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#a1a1aa" }}
            tickFormatter={(value: number) => formatCompactCurrency(value)}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#fafafa" }} />
          <Legend
            iconType="square"
            iconSize={8}
            formatter={(value) => (
              <span className="text-xs text-zinc-500">
                {value === "income" ? "Pemasukan" : "Pengeluaran"}
              </span>
            )}
          />
          <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="expense" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
