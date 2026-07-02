import { describe, expect, it } from "vitest";
import {
  AuditEventType,
  ComplianceResult,
  DomainRuleError,
  JobStatus,
  ScriptDetailLevel,
  ScriptScope,
  assertCanCreateGenerationJob,
  assertScriptScope,
  assertTenEpisodePlan,
  assertVersionIdentityIsNotUpdated,
  auditEventForCompliance,
  canRetryJob,
  nextVersionNo
} from "./index.js";
import type { PlanEpisode } from "./index.js";

const episode = (index: number): PlanEpisode => ({
  conflict: `Conflict ${index}`,
  endingHook: `Hook ${index}`,
  synopsis: `Synopsis ${index}`,
  title: `Episode ${index}`,
  turningPoint: `Turn ${index}`
});

describe("domain rules", () => {
  it("requires exactly ten complete plan episodes", () => {
    expect(() =>
      assertTenEpisodePlan(Array.from({ length: 10 }, (_, i) => episode(i + 1)))
    ).not.toThrow();

    expect(() => assertTenEpisodePlan([episode(1)])).toThrow(DomainRuleError);
  });

  it("blocks generation jobs until compliance is allowed", () => {
    expect(() =>
      assertCanCreateGenerationJob(ComplianceResult.Allowed)
    ).not.toThrow();
    expect(() =>
      assertCanCreateGenerationJob(ComplianceResult.Rejected)
    ).toThrow(DomainRuleError);
  });

  it("maps compliance outcomes to audit event types", () => {
    expect(auditEventForCompliance(ComplianceResult.Allowed)).toBe(
      AuditEventType.ComplianceAllowed
    );
    expect(auditEventForCompliance(ComplianceResult.NeedsReview)).toBe(
      AuditEventType.ComplianceReviewRequired
    );
    expect(auditEventForCompliance(ComplianceResult.Rejected)).toBe(
      AuditEventType.ComplianceRejected
    );
  });

  it("limits video-ready scripts to the first three episodes", () => {
    expect(() =>
      assertScriptScope(ScriptScope.Episode, ScriptDetailLevel.VideoReady, 3)
    ).not.toThrow();
    expect(() =>
      assertScriptScope(ScriptScope.Episode, ScriptDetailLevel.VideoReady, 4)
    ).toThrow(DomainRuleError);
  });

  it("keeps version content immutable after creation", () => {
    expect(() => assertVersionIdentityIsNotUpdated({})).not.toThrow();
    expect(() =>
      assertVersionIdentityIsNotUpdated({ snapshot: { changed: true } })
    ).toThrow(DomainRuleError);
  });

  it("derives retry and version order helpers", () => {
    expect(canRetryJob(JobStatus.FailedRetryable, true)).toBe(true);
    expect(canRetryJob(JobStatus.FailedFinal, true)).toBe(false);
    expect(nextVersionNo([1, 2, 4])).toBe(5);
  });
});
