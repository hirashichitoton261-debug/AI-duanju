import {
  ActorType,
  auditEventForCompliance,
  canCreateGenerationJob
} from "@ai-duanju/domain";
import type {
  ComplianceEventDraft,
  GenerationJobDraft,
  ProjectDraft,
  ProjectInputDraft
} from "@ai-duanju/domain";
import type { PrismaClient } from "../client.js";
import { createRepositories } from "./registry.js";

export interface CreateProjectInputReview {
  compliance: ComplianceEventDraft;
  generationJob?: GenerationJobDraft;
  input: ProjectInputDraft;
  project: ProjectDraft;
}

export class ProjectWorkflowRepository {
  constructor(private readonly db: PrismaClient) {}

  async createProjectInputReview(draft: CreateProjectInputReview) {
    return this.db.$transaction(async (tx) => {
      const repos = createRepositories(tx);
      const project = await repos.projects.create(draft.project);
      const input = await repos.projectInputs.create(project.id, draft.input);
      const complianceEvent = await repos.compliance.create(
        project.id,
        input.id,
        draft.compliance
      );
      const auditEvent = await repos.auditEvents.create(project.id, {
        actorType: ActorType.System,
        eventType: auditEventForCompliance(draft.compliance.result),
        inputId: input.id,
        message: draft.compliance.humanMessage,
        metadata: {
          complianceEventId: complianceEvent.id,
          result: draft.compliance.result
        }
      });

      const generationJob =
        draft.generationJob &&
        canCreateGenerationJob(draft.compliance.result)
          ? await repos.generationJobs.createAfterCompliance(
              project.id,
              draft.compliance.result,
              {
                ...draft.generationJob,
                inputId: draft.generationJob.inputId ?? input.id
              }
            )
          : undefined;

      return {
        auditEvent,
        complianceEvent,
        generationJob,
        input,
        project
      };
    });
  }
}
