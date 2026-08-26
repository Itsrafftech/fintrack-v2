import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { GoalCard } from "@/components/savings-goals/GoalCard";
import { AddGoalModal } from "@/components/savings-goals/AddGoalModal";

export const dynamic = "force-dynamic";

export default async function SavingsGoalsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const goals = await prisma.savingsGoal.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <AddGoalModal />
      </div>

      {goals.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white px-5 py-16 text-center shadow-none">
          <p className="text-sm text-zinc-400">
            Belum ada savings goal. Buat goal pertamamu!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}
    </div>
  );
}
