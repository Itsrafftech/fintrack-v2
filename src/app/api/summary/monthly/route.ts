import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { MONTH_NAMES_ID } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year")) || new Date().getFullYear();

  const start = new Date(Date.UTC(year, 0, 1));
  const end = new Date(Date.UTC(year + 1, 0, 1));

  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id, date: { gte: start, lt: end } },
    select: { amount: true, type: true, date: true },
  });

  const months = Array.from({ length: 12 }, (_, i) => ({
    month: MONTH_NAMES_ID[i],
    income: 0,
    expense: 0,
  }));

  for (const tx of transactions) {
    const monthIndex = new Date(tx.date).getUTCMonth();
    if (tx.type === "income") {
      months[monthIndex].income += tx.amount;
    } else if (tx.type === "expense") {
      months[monthIndex].expense += tx.amount;
    }
  }

  return NextResponse.json(months);
}
