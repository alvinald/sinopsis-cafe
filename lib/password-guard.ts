import { DEFAULT_USER_PASSWORD } from "@/lib/constants/password";
import { verifyPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function isUsingDefaultPassword(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, providerId: "credential" },
    select: { password: true },
  });

  if (!account?.password) {
    return false;
  }

  return verifyPassword(account.password, DEFAULT_USER_PASSWORD);
}
