import type { Prisma, PrismaClient } from "@prisma/client";

export type RepositoryDb = PrismaClient | Prisma.TransactionClient;
