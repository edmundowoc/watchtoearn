import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@user.local";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await bcrypt.hash("demo1234", 10),
        referralCode: "DEMOREF",
        points: 2500
      }
    });
    console.log("Utworzono użytkownika demo:", user.email);
  } else {
    console.log("Użytkownik demo już istnieje");
  }
}

main().catch(async (e) => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
