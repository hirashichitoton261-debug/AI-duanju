import { Prisma } from "@prisma/client";
import type { JsonValue } from "@ai-duanju/domain";

export function toPrismaJson(
  value: JsonValue | undefined
): Prisma.InputJsonValue | undefined {
  return value === undefined ? undefined : (value as Prisma.InputJsonValue);
}
