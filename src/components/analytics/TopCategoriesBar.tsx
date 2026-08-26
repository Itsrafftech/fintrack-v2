"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";
import type { CategorySlice } from "@/components/dashboard/CategoryDonutChart";

export function TopCategoriesBar({ data }: { data: CategorySlice[] }) {
  const top5 = data.slice(0, 5);

  if (top5.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-zinc-400">
        Belum ada data pengeluaran
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={top5}
          layout="vertical"
          margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f4f4f5" />
          <XAxis
            type="number"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "#a1a1aa" }}
            tickFormatter={(v: number) => formatCompactCurrency(v)}
          />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            width={90}
            tick={{ fontSize: 12, fill: "#3f3f46" }}
          />
          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            cursor={{ fill: "#fafafa" }}
            contentStyle={{
              borderRadius: 8,
              borderColor: "#e4e4e7",
              fontSize: 12,
              fontFamily: "var(--font-poppins)",
            }}
          />
          <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={20}>
            {top5.map((entry, index) => (
              <Cell
                key={entry.categoryId}
                fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
