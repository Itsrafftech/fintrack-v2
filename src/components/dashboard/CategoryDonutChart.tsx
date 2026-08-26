"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CHART_COLORS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

export interface CategorySlice {
  categoryId: string;
  name: string;
  color: string;
  total: number;
}

export function CategoryDonutChart({ data }: { data: CategorySlice[] }) {
  const total = data.reduce((sum, d) => sum + d.total, 0);

  if (data.length === 0) {
    return (
      <div className="flex h-64 flex-col items-center justify-center text-center">
        <p className="text-sm text-zinc-400">Belum ada pengeluaran bulan ini</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div className="relative h-56 w-56 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="name"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.categoryId}
                  fill={entry.color || CHART_COLORS[index % CHART_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => formatCurrency(Number(value))}
              contentStyle={{
                borderRadius: 8,
                borderColor: "#e4e4e7",
                fontSize: 12,
                fontFamily: "var(--font-poppins)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-wide text-zinc-400">
            Total
          </span>
          <span className="font-poppins text-sm font-semibold text-zinc-900">
            {formatCurrency(total)}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2">
        {data.map((entry, index) => {
          const pct = total > 0 ? (entry.total / total) * 100 : 0;
          return (
            <li key={entry.categoryId} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{
                  backgroundColor:
                    entry.color || CHART_COLORS[index % CHART_COLORS.length],
                }}
              />
              <span className="flex-1 truncate text-zinc-700">{entry.name}</span>
              <span className="text-zinc-400">{pct.toFixed(0)}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
