import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  aiDuanjuPrisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.aiDuanjuPrisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["error", "warn"]
        : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.aiDuanjuPrisma = prisma;
}

export type { PrismaClient };
