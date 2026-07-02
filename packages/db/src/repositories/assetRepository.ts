import type { AssetDraft } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class AssetRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string, draft: AssetDraft) {
    return this.db.asset.create({
      data: {
        authorizationType: draft.authorizationType,
        description: draft.description,
        metadata: toPrismaJson(draft.metadata),
        name: draft.name,
        projectId,
        sourceKind: draft.sourceKind
      }
    });
  }
}
