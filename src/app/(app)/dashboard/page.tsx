import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { currentMonthString, getMonthRange } from "@/lib/utils";
import { MONTH_NAMES_ID } from "@/lib/constants";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { MonthlyBarChart, type MonthlyDatum } from "@/components/dashboard/MonthlyBarChart";
import { CategoryDonutChart, type CategorySlice } from "@/components/dashboard/CategoryDonutChart";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { SavingsGoalsWidget } from "@/components/dashboard/SavingsGoalsWidget";
import { QuickAddForm } from "@/components/dashboard/QuickAddForm";

// Always fresh: financial data should never be served from a static cache.
export const dynamic = "force-dynamic";

function prevMonthString(month: string) {
  const [year, mon] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, mon - 2, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function pctChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / previous) * 100;
}

async function getMonthTotals(userId: string, month: string) {
  const { start, end } = getMonthRange(month);
  const [incomeAgg, expenseAgg] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId, type: "income", date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId, type: "expense", date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
  ]);
  return {
    income: incomeAgg._sum.amount ?? 0,
    expense: expenseAgg._sum.amount ?? 0,
  };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const month = currentMonthString();
  const year = new Date().getFullYear();
  const { start, end } = getMonthRange(month);

  const [current, previous, yearTransactions, categoryExpenses, recentTransactions, goals, categories] =
    await Promise.all([
      getMonthTotals(userId, month),
      getMonthTotals(userId, prevMonthString(month)),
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
      prisma.transaction.findMany({
        where: { userId },
        take: 5,
        orderBy: { date: "desc" },
        include: { category: true },
      }),
      prisma.savingsGoal.findMany({
        where: { userId },
        take: 4,
        orderBy: { createdAt: "desc" },
      }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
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
  for (const tx of categoryExpenses) {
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

  const balance = current.income - current.expense;

  return (
    <div className="space-y-6">
      <SummaryCards
        totalIncome={current.income}
        totalExpense={current.expense}
        balance={balance}
        incomeTrendPct={pctChange(current.income, previous.income)}
        expenseTrendPct={pctChange(current.expense, previous.expense)}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
            <h3 className="font-poppins mb-2 text-sm font-semibold text-zinc-900">
              Tren Bulanan {year}
            </h3>
            <MonthlyBarChart data={monthly} />
          </div>

          <RecentTransactions transactions={recentTransactions} />
        </div>

        <div className="space-y-6">
          <QuickAddForm categories={categories} />
          <SavingsGoalsWidget goals={goals} />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white px-5 py-4 shadow-none">
        <h3 className="font-poppins mb-4 text-sm font-semibold text-zinc-900">
          Pengeluaran per Kategori
        </h3>
        <CategoryDonutChart data={categorySlices} />
      </div>
    </div>
  );
}
