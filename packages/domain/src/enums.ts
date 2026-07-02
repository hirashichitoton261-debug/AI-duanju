export const InputMode = {
  Idea: "IDEA",
  ReferenceClip: "REFERENCE_CLIP",
  TextFile: "TEXT_FILE"
} as const;
export type InputMode = (typeof InputMode)[keyof typeof InputMode];

export const SourceKind = {
  GeneratedArtifact: "GENERATED_ARTIFACT",
  LocalAsset: "LOCAL_ASSET",
  System: "SYSTEM",
  UploadedFile: "UPLOADED_FILE",
  UserText: "USER_TEXT"
} as const;
export type SourceKind = (typeof SourceKind)[keyof typeof SourceKind];

export const AuthorizationType = {
  Licensed: "LICENSED",
  PlatformReference: "PLATFORM_REFERENCE",
  PublicDomain: "PUBLIC_DOMAIN",
  Unspecified: "UNSPECIFIED",
  UserOwned: "USER_OWNED"
} as const;
export type AuthorizationType =
  (typeof AuthorizationType)[keyof typeof AuthorizationType];

export const ComplianceResult = {
  Allowed: "ALLOWED",
  NeedsReview: "NEEDS_REVIEW",
  Pending: "PENDING",
  Rejected: "REJECTED"
} as const;
export type ComplianceResult =
  (typeof ComplianceResult)[keyof typeof ComplianceResult];

export const ScriptScope = {
  Episode: "EPISODE",
  Segment: "SEGMENT",
  TenEpisodePackage: "TEN_EPISODE_PACKAGE"
} as const;
export type ScriptScope = (typeof ScriptScope)[keyof typeof ScriptScope];

export const ScriptDetailLevel = {
  Draft: "DRAFT",
  VideoReady: "VIDEO_READY"
} as const;
export type ScriptDetailLevel =
  (typeof ScriptDetailLevel)[keyof typeof ScriptDetailLevel];

export const JobType = {
  AssetGeneration: "ASSET_GENERATION",
  Cleanup: "CLEANUP",
  ComplianceCheck: "COMPLIANCE_CHECK",
  ExportPackage: "EXPORT_PACKAGE",
  PlanGeneration: "PLAN_GENERATION",
  SampleVideoGeneration: "SAMPLE_VIDEO_GENERATION",
  ScriptGeneration: "SCRIPT_GENERATION"
} as const;
export type JobType = (typeof JobType)[keyof typeof JobType];

export const JobStatus = {
  CancelRequested: "CANCEL_REQUESTED",
  Cancelled: "CANCELLED",
  FailedFinal: "FAILED_FINAL",
  FailedRetryable: "FAILED_RETRYABLE",
  Queued: "QUEUED",
  Running: "RUNNING",
  Succeeded: "SUCCEEDED"
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export const StepType = {
  AssetGeneration: "ASSET_GENERATION",
  AuditWrite: "AUDIT_WRITE",
  Cleanup: "CLEANUP",
  ComplianceCheck: "COMPLIANCE_CHECK",
  PlanGeneration: "PLAN_GENERATION",
  SampleVideoGeneration: "SAMPLE_VIDEO_GENERATION",
  ScriptGeneration: "SCRIPT_GENERATION",
  StorageWrite: "STORAGE_WRITE",
  VersionCreate: "VERSION_CREATE"
} as const;
export type StepType = (typeof StepType)[keyof typeof StepType];

export const StepStatus = {
  Cancelled: "CANCELLED",
  Failed: "FAILED",
  Pending: "PENDING",
  Running: "RUNNING",
  Succeeded: "SUCCEEDED"
} as const;
export type StepStatus = (typeof StepStatus)[keyof typeof StepStatus];

export const ArtifactType = {
  Audio: "AUDIO",
  ExportArchive: "EXPORT_ARCHIVE",
  Image: "IMAGE",
  InputFile: "INPUT_FILE",
  InputText: "INPUT_TEXT",
  Log: "LOG",
  Other: "OTHER",
  PlanSnapshot: "PLAN_SNAPSHOT",
  ReferenceClip: "REFERENCE_CLIP",
  ScriptEpisode: "SCRIPT_EPISODE",
  ScriptPackage: "SCRIPT_PACKAGE",
  ScriptSegment: "SCRIPT_SEGMENT",
  VideoSample: "VIDEO_SAMPLE"
} as const;
export type ArtifactType = (typeof ArtifactType)[keyof typeof ArtifactType];

export const ArtifactStatus = {
  Available: "AVAILABLE",
  Deleted: "DELETED",
  Failed: "FAILED",
  MissingFile: "MISSING_FILE",
  Orphaned: "ORPHANED",
  Staged: "STAGED"
} as const;
export type ArtifactStatus =
  (typeof ArtifactStatus)[keyof typeof ArtifactStatus];

export const VersionObjectType = {
  Artifact: "ARTIFACT",
  Plan: "PLAN",
  Project: "PROJECT",
  Script: "SCRIPT"
} as const;
export type VersionObjectType =
  (typeof VersionObjectType)[keyof typeof VersionObjectType];

export const ActorType = {
  System: "SYSTEM",
  User: "USER",
  Worker: "WORKER"
} as const;
export type ActorType = (typeof ActorType)[keyof typeof ActorType];

export const AuditEventType = {
  ArtifactCleaned: "ARTIFACT_CLEANED",
  ArtifactDeleted: "ARTIFACT_DELETED",
  ArtifactMissing: "ARTIFACT_MISSING",
  ComplianceAllowed: "COMPLIANCE_ALLOWED",
  ComplianceRejected: "COMPLIANCE_REJECTED",
  ComplianceReviewRequired: "COMPLIANCE_REVIEW_REQUIRED",
  JobCreated: "JOB_CREATED",
  JobRetryRequested: "JOB_RETRY_REQUESTED",
  JobStatusChanged: "JOB_STATUS_CHANGED",
  ProjectCreated: "PROJECT_CREATED",
  ProjectSaved: "PROJECT_SAVED",
  ProjectSaveFailed: "PROJECT_SAVE_FAILED",
  SaveFailed: "SAVE_FAILED",
  StorageWriteFailed: "STORAGE_WRITE_FAILED",
  VersionCreated: "VERSION_CREATED",
  VersionCreateFailed: "VERSION_CREATE_FAILED",
  VersionSetCurrent: "VERSION_SET_CURRENT"
} as const;
export type AuditEventType =
  (typeof AuditEventType)[keyof typeof AuditEventType];
