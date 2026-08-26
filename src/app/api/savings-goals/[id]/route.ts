import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = await params;
  const body = await request.json();

  // Partial update: only touch fields that were actually sent.
  const data: Record<string, unknown> = {};
  if (typeof body.currentAmount === "number") data.currentAmount = body.currentAmount;
  if (typeof body.name === "string") data.name = body.name;
  if (typeof body.targetAmount === "number") data.targetAmount = body.targetAmount;
  if (body.targetDate !== undefined) {
    data.targetDate = body.targetDate ? new Date(body.targetDate) : null;
  }
  if (typeof body.icon === "string") data.icon = body.icon;
  if (typeof body.color === "string") data.color = body.color;

  try {
    const goal = await prisma.savingsGoal.update({ where: { id, userId }, data });
    return NextResponse.json(goal);
  } catch {
    return NextResponse.json({ error: "Goal not found" }, { status: 404 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = await params;

  try {
    await prisma.savingsGoal.delete({ where: { id, userId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Goal not found" }, { status: 404 });
  }
}
