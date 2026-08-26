import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getMonthRange } from "@/lib/utils";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { TransactionTable } from "@/components/transactions/TransactionTable";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";

export const dynamic = "force-dynamic";

interface TransactionsPageProps {
  searchParams: Promise<{ month?: string; category?: string; type?: string }>;
}

export default async function TransactionsPage({ searchParams }: TransactionsPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;

  const where: Record<string, unknown> = { userId: session.user.id };
  if (params.month) {
    const { start, end } = getMonthRange(params.month);
    where.date = { gte: start, lt: end };
  }
  if (params.category) {
    where.categoryId = params.category;
  }
  if (params.type === "income" || params.type === "expense") {
    where.type = params.type;
  }

  const [transactions, categories] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: "desc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TransactionFilters categories={categories} />
        <AddTransactionModal categories={categories} />
      </div>

      <TransactionTable transactions={transactions} />
    </div>
  );
}
