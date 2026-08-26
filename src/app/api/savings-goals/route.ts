import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const goals = await prisma.savingsGoal.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(goals);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, targetAmount, targetDate, icon, color } = body;

  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  if (typeof targetAmount !== "number" || targetAmount <= 0) {
    return NextResponse.json(
      { error: "targetAmount must be a positive number" },
      { status: 400 }
    );
  }

  const goal = await prisma.savingsGoal.create({
    data: {
      name,
      targetAmount,
      targetDate: targetDate ? new Date(targetDate) : null,
      icon: icon || "PiggyBank",
      color: color || "#6366f1",
      userId: session.user.id,
    },
  });

  return NextResponse.json(goal, { status: 201 });
}
