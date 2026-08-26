import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.category.createMany({
    data: [
      { name: "Gaji", color: "#22c55e", icon: "Briefcase", type: "income" },
      { name: "Freelance", color: "#10b981", icon: "Laptop", type: "income" },
      { name: "Investasi", color: "#6366f1", icon: "TrendingUp", type: "income" },
      { name: "Makanan", color: "#f97316", icon: "UtensilsCrossed", type: "expense" },
      { name: "Transport", color: "#3b82f6", icon: "Car", type: "expense" },
      { name: "Kesehatan", color: "#ec4899", icon: "HeartPulse", type: "expense" },
      { name: "Belanja", color: "#f43f5e", icon: "ShoppingBag", type: "expense" },
      { name: "Hiburan", color: "#8b5cf6", icon: "Gamepad2", type: "expense" },
      { name: "Tagihan", color: "#f59e0b", icon: "Receipt", type: "expense" },
      { name: "Pendidikan", color: "#14b8a6", icon: "BookOpen", type: "expense" },
    ],
    skipDuplicates: true,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
