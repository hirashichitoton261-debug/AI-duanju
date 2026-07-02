import {
  ActorType,
  AuditEventType,
  JobStatus,
  StepStatus,
  assertCanCreateGenerationJob,
  isTerminalJobStatus
} from "@ai-duanju/domain";
import type {
  ComplianceResult,
  GenerationJobDraft,
  JobTransition,
  StepType
} from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class GenerationJobRepository {
  constructor(private readonly db: RepositoryDb) {}

  async createAfterCompliance(
    projectId: string,
    complianceResult: ComplianceResult,
    draft: GenerationJobDraft
  ) {
    assertCanCreateGenerationJob(complianceResult);

    const job = await this.db.generationJob.create({
      data: {
        inputId: draft.inputId,
        jobType: draft.jobType,
        maxAttempts: draft.maxAttempts,
        parentJobId: draft.parentJobId,
        payload: toPrismaJson(draft.payload),
        priority: draft.priority,
        projectId,
        retryOfJobId: draft.retryOfJobId,
        status: JobStatus.Queued
      }
    });

    await this.db.auditEvent.create({
      data: {
        actorType: ActorType.System,
        eventType: AuditEventType.JobCreated,
        jobId: job.id,
        metadata: toPrismaJson({ jobType: draft.jobType }),
        projectId
      }
    });

    return job;
  }

  async createStep(jobId: string, stepType: StepType) {
    return this.db.jobStep.create({
      data: {
        jobId,
        status: StepStatus.Pending,
        stepType
      }
    });
  }

  async transition(jobId: string, transition: JobTransition) {
    const finishedAt = isTerminalJobStatus(transition.status)
      ? new Date()
      : undefined;

    const job = await this.db.generationJob.update({
      data: {
        errorCode: transition.errorCode,
        finishedAt,
        humanMessage: transition.humanMessage,
        retryable: transition.retryable,
        status: transition.status
      },
      where: { id: jobId }
    });

    await this.db.auditEvent.create({
      data: {
        actorType: ActorType.Worker,
        eventType: AuditEventType.JobStatusChanged,
        jobId,
        metadata: toPrismaJson({ status: transition.status }),
        projectId: job.projectId
      }
    });

    return job;
  }
}
