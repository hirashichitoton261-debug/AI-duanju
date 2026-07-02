import {
  AuditEventType,
  ComplianceResult,
  JobStatus,
  ScriptDetailLevel,
  ScriptScope,
  type AuditEventType as AuditEventTypeValue,
  type ComplianceResult as ComplianceResultValue,
  type JobStatus as JobStatusValue,
  type ScriptDetailLevel as ScriptDetailLevelValue,
  type ScriptScope as ScriptScopeValue
} from "./enums.js";
import type { PlanEpisode } from "./types.js";

const PLAN_EPISODE_COUNT = 10;
const FIRST_VIDEO_READY_EPISODES = new Set([1, 2, 3]);

export class DomainRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainRuleError";
  }
}

export function assertTenEpisodePlan(episodes: PlanEpisode[]): void {
  if (episodes.length !== PLAN_EPISODE_COUNT) {
    throw new DomainRuleError("plans.episodes must contain exactly 10 items");
  }

  episodes.forEach((episode, index) => {
    const number = index + 1;
    assertNonEmpty(episode.title, `episode ${number} title`);
    assertNonEmpty(episode.synopsis, `episode ${number} synopsis`);
    assertNonEmpty(episode.conflict, `episode ${number} conflict`);
    assertNonEmpty(episode.turningPoint, `episode ${number} turningPoint`);
    assertNonEmpty(episode.endingHook, `episode ${number} endingHook`);
  });
}

export function assertScriptScope(
  scope: ScriptScopeValue,
  detailLevel: ScriptDetailLevelValue,
  episodeNo?: number,
  segmentNo?: number
): void {
  if (scope === ScriptScope.TenEpisodePackage && episodeNo !== undefined) {
    throw new DomainRuleError("ten-episode package scripts cannot set episodeNo");
  }

  if (scope === ScriptScope.Segment && segmentNo === undefined) {
    throw new DomainRuleError("segment scripts must set segmentNo");
  }

  if (
    detailLevel === ScriptDetailLevel.VideoReady &&
    (episodeNo === undefined || !FIRST_VIDEO_READY_EPISODES.has(episodeNo))
  ) {
    throw new DomainRuleError(
      "video-ready scripts are limited to episodes 1 through 3"
    );
  }
}

export function canCreateGenerationJob(
  result: ComplianceResultValue
): boolean {
  return result === ComplianceResult.Allowed;
}

export function assertCanCreateGenerationJob(
  result: ComplianceResultValue
): void {
  if (!canCreateGenerationJob(result)) {
    throw new DomainRuleError(
      "generation jobs require an allowed compliance result"
    );
  }
}

export function auditEventForCompliance(
  result: ComplianceResultValue
): AuditEventTypeValue {
  if (result === ComplianceResult.Allowed) {
    return AuditEventType.ComplianceAllowed;
  }

  if (result === ComplianceResult.NeedsReview) {
    return AuditEventType.ComplianceReviewRequired;
  }

  return AuditEventType.ComplianceRejected;
}

export function isTerminalJobStatus(status: JobStatusValue): boolean {
  return (
    status === JobStatus.Cancelled ||
    status === JobStatus.FailedFinal ||
    status === JobStatus.Succeeded
  );
}

export function canRetryJob(status: JobStatusValue, retryable: boolean): boolean {
  return status === JobStatus.FailedRetryable && retryable;
}

export interface VersionIdentityUpdate {
  artifactRefs?: unknown;
  objectId?: unknown;
  objectType?: unknown;
  projectId?: unknown;
  snapshot?: unknown;
  sourceJobId?: unknown;
  versionNo?: unknown;
}

export function assertVersionIdentityIsNotUpdated(
  update: VersionIdentityUpdate
): void {
  const immutableFields: Array<keyof VersionIdentityUpdate> = [
    "artifactRefs",
    "objectId",
    "objectType",
    "projectId",
    "snapshot",
    "sourceJobId",
    "versionNo"
  ];

  const changedField = immutableFields.find(
    (field) => update[field] !== undefined
  );
  if (changedField) {
    throw new DomainRuleError(
      `version field ${changedField} is immutable after creation`
    );
  }
}

export function nextVersionNo(existingVersionNos: number[]): number {
  if (existingVersionNos.length === 0) {
    return 1;
  }

  return Math.max(...existingVersionNos) + 1;
}

function assertNonEmpty(value: string, label: string): void {
  if (value.trim().length === 0) {
    throw new DomainRuleError(`${label} is required`);
  }
}
