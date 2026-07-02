import type { ComplianceEventDraft } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class ComplianceRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(
    projectId: string,
    inputId: string | undefined,
    draft: ComplianceEventDraft,
    jobId?: string
  ) {
    return this.db.complianceEvent.create({
      data: {
        details: toPrismaJson(draft.details),
        humanMessage: draft.humanMessage,
        inputId,
        jobId,
        policyCode: draft.policyCode,
        projectId,
        reasonCode: draft.reasonCode,
        result: draft.result
      }
    });
  }
}
