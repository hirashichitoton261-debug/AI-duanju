import type { AuditEventDraft } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class AuditEventRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string | undefined, event: AuditEventDraft) {
    return this.db.auditEvent.create({
      data: {
        actorType: event.actorType,
        artifactId: event.artifactId,
        eventType: event.eventType,
        inputId: event.inputId,
        jobId: event.jobId,
        message: event.message,
        metadata: toPrismaJson(event.metadata),
        projectId,
        versionId: event.versionId
      }
    });
  }
}
