import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { currentMonthString, getMonthRange } from "@/lib/utils";
import { MONTH_NAMES_ID } from "@/lib/constants";
import { MonthlyBarChart, type MonthlyDatum } from "@/components/dashboard/MonthlyBarChart";
import { CategoryDonutChart, type CategorySlice } from "@/components/dashboard/CategoryDonutChart";
import { TopCategoriesBar } from "@/components/analytics/TopCategoriesBar";
import { MonthlyComparisonTable } from "@/components/analytics/MonthlyComparisonTable";
import { MonthPicker } from "@/components/analytics/MonthPicker";

export const dynamic = "force-dynamic";

interface AnalyticsPageProps {
  searchParams: Promise<{ month?: string }>;
}

export default async function AnalyticsPage({ searchParams }: AnalyticsPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const params = await searchParams;
  const month = params.month || currentMonthString();
  const year = Number(month.split("-")[0]) || new Date().getFullYear();
  const { start, end } = getMonthRange(month);

  const [yearTransactions, monthExpenses] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: new Date(Date.UTC(year, 0, 1)),
          lt: new Date(Date.UTC(year + 1, 0, 1)),
        },
      },
      select: { amount: true, type: true, date: true },
    }),
    prisma.transaction.findMany({
      where: { userId, type: "expense", date: { gte: start, lt: end } },
      include: { category: true },
    }),
  ]);

  const monthly: MonthlyDatum[] = Array.from({ length: 12 }, (_, i) => ({
    month: MONTH_NAMES_ID[i],
    income: 0,
    expense: 0,
  }));
  for (const tx of yearTransactions) {
    const idx = new Date(tx.date).getUTCMonth();
    if (tx.type === "income") monthly[idx].income += tx.amount;
    else monthly[idx].expense += tx.amount;
  }

  const byCategoryMap = new Map<string, CategorySlice>();
  for (const tx of monthExpenses) {
    const key = tx.categoryId ?? "uncategorized";
    const existing = byCategoryMap.get(key);
    if (existing) {
      existing.total += tx.amount;
    } else {
      byCategoryMap.set(key, {
        categoryId: key,
        name: tx.category?.name ?? "Lainnya",
        color: tx.category?.color ?? "#a1a1aa",
        total: tx.amount,
      });
    }
  }
  const categorySlices = Array.from(byCategoryMap.values()).sort(
    (a, b) => b.total - a.total
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
        <h3 className="font-poppins mb-2 text-sm font-semibold text-zinc-900">
          Tren Bulanan {year}
        </h3>
        <MonthlyBarChart data={monthly} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-poppins text-sm font-semibold text-zinc-900">
              Pengeluaran per Kategori
            </h3>
            <MonthPicker defaultMonth={month} />
          </div>
          <CategoryDonutChart data={categorySlices} />
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
          <h3 className="font-poppins mb-4 text-sm font-semibold text-zinc-900">
            Top 5 Kategori
          </h3>
          <TopCategoriesBar data={categorySlices} />
        </div>
      </div>

      <div>
        <h3 className="font-poppins mb-3 text-sm font-semibold text-zinc-900">
          Perbandingan Bulanan
        </h3>
        <MonthlyComparisonTable data={monthly} />
      </div>
    </div>
  );
}
