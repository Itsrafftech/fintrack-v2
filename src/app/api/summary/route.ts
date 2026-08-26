import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { currentMonthString, getMonthRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") || currentMonthString();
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

  const total_income = incomeAgg._sum.amount ?? 0;
  const total_expense = expenseAgg._sum.amount ?? 0;

  return NextResponse.json({
    total_income,
    total_expense,
    balance: total_income - total_expense,
  });
}
