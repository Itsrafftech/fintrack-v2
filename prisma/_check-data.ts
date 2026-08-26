import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const txCount = await prisma.transaction.count();
  const goalCount = await prisma.savingsGoal.count();
  console.log(JSON.stringify({ txCount, goalCount }));
}
main().finally(() => prisma.$disconnect());
