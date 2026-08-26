import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { currentMonthString, getMonthRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month") || currentMonthString();
  const { start, end } = getMonthRange(month);

  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id, type: "expense", date: { gte: start, lt: end } },
    include: { category: true },
  });

  const byCategory = new Map<
    string,
    { categoryId: string; name: string; color: string; total: number }
  >();

  for (const tx of transactions) {
    const key = tx.categoryId ?? "uncategorized";
    const name = tx.category?.name ?? "Lainnya";
    const color = tx.category?.color ?? "#a1a1aa";
    const existing = byCategory.get(key);
    if (existing) {
      existing.total += tx.amount;
    } else {
      byCategory.set(key, { categoryId: key, name, color, total: tx.amount });
    }
  }

  const result = Array.from(byCategory.values()).sort(
    (a, b) => b.total - a.total
  );

  return NextResponse.json(result);
}
