import type { JsonValue, ScriptDraft } from "@ai-duanju/domain";
import { assertScriptScope } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class ScriptRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string, planId: string | undefined, draft: ScriptDraft) {
    assertScriptScope(
      draft.scope,
      draft.detailLevel,
      draft.episodeNo,
      draft.segmentNo
    );

    return this.db.script.create({
      data: {
        content: toPrismaJson(draft.content as JsonValue) ?? {},
        detailLevel: draft.detailLevel,
        episodeNo: draft.episodeNo,
        planId,
        projectId,
        scope: draft.scope,
        segmentNo: draft.segmentNo
      }
    });
  }
}
