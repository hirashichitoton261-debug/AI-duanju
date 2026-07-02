import type { ArtifactDraft } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class ArtifactRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string, draft: ArtifactDraft) {
    return this.db.artifact.create({
      data: {
        artifactType: draft.artifactType,
        assetId: draft.assetId,
        byteSize:
          draft.byteSize === undefined ? undefined : BigInt(draft.byteSize),
        checksumSha256: draft.checksumSha256,
        errorCode: draft.errorCode,
        humanMessage: draft.humanMessage,
        jobId: draft.jobId,
        metadata: toPrismaJson(draft.metadata),
        mimeType: draft.mimeType,
        projectId,
        status: draft.status,
        storageKey: draft.storageKey,
        title: draft.title
      }
    });
  }
}
