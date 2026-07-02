import type { JsonValue, PlanDraft } from "@ai-duanju/domain";
import { assertTenEpisodePlan } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class PlanRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string, inputId: string | undefined, draft: PlanDraft) {
    assertTenEpisodePlan(draft.episodes);

    return this.db.plan.create({
      data: {
        episodes: toPrismaJson(draft.episodes as unknown as JsonValue) ?? [],
        inputId,
        premise: draft.premise,
        projectId,
        title: draft.title
      }
    });
  }
}
