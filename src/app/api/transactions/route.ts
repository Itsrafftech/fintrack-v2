import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getMonthRange } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { searchParams } = new URL(request.url);
  const month = searchParams.get("month");
  const categoryId = searchParams.get("category");
  const type = searchParams.get("type");

  const where: Record<string, unknown> = { userId };

  if (month) {
    const { start, end } = getMonthRange(month);
    where.date = { gte: start, lt: end };
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (type === "income" || type === "expense") {
    where.type = type;
  }

  const transactions = await prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(transactions);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const body = await request.json();
  const { amount, type, description, categoryId, date } = body;

  if (typeof amount !== "number" || amount <= 0) {
    return NextResponse.json(
      { error: "amount must be a positive number" },
      { status: 400 }
    );
  }
  if (type !== "income" && type !== "expense") {
    return NextResponse.json(
      { error: "type must be 'income' or 'expense'" },
      { status: 400 }
    );
  }

  const transaction = await prisma.transaction.create({
    data: {
      amount,
      type,
      description: description || null,
      categoryId: categoryId || null,
      date: date ? new Date(date) : new Date(),
      userId,
    },
    include: { category: true },
  });

  return NextResponse.json(transaction, { status: 201 });
}
