import type { ProjectInputDraft } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class ProjectInputRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string, draft: ProjectInputDraft) {
    return this.db.projectInput.create({
      data: {
        authorizationType: draft.authorizationType,
        metadata: toPrismaJson(draft.metadata),
        mode: draft.mode,
        normalizedText: draft.normalizedText,
        originalText: draft.originalText,
        projectId,
        sourceKind: draft.sourceKind,
        sourceUri: draft.sourceUri
      }
    });
  }
}
