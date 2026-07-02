import type {
  ActorType,
  ArtifactStatus,
  ArtifactType,
  AuditEventType,
  AuthorizationType,
  ComplianceResult,
  InputMode,
  JobStatus,
  JobType,
  ScriptDetailLevel,
  ScriptScope,
  SourceKind,
  VersionObjectType
} from "./enums.js";

export type JsonObject = Record<string, unknown>;
export type JsonArray = unknown[];
export type JsonValue =
  | JsonArray
  | JsonObject
  | boolean
  | null
  | number
  | string;

export interface PlanEpisode {
  title: string;
  synopsis: string;
  conflict: string;
  turningPoint: string;
  endingHook: string;
}

export interface ProjectDraft {
  description?: string;
  title: string;
}

export interface ProjectInputDraft {
  authorizationType: AuthorizationType;
  mode: InputMode;
  normalizedText?: string;
  originalText?: string;
  sourceKind: SourceKind;
  sourceUri?: string;
  metadata?: JsonObject;
}

export interface ComplianceEventDraft {
  details?: JsonObject;
  humanMessage?: string;
  policyCode?: string;
  reasonCode?: string;
  result: ComplianceResult;
}

export interface PlanDraft {
  episodes: PlanEpisode[];
  premise?: string;
  title: string;
}

export interface ScriptDraft {
  content: JsonValue;
  detailLevel: ScriptDetailLevel;
  episodeNo?: number;
  scope: ScriptScope;
  segmentNo?: number;
}

export interface AssetDraft {
  authorizationType: AuthorizationType;
  description?: string;
  metadata?: JsonObject;
  name: string;
  sourceKind: SourceKind;
}

export interface GenerationJobDraft {
  inputId?: string;
  jobType: JobType;
  maxAttempts?: number;
  parentJobId?: string;
  payload?: JsonObject;
  priority?: number;
  retryOfJobId?: string;
}

export interface ArtifactDraft {
  artifactType: ArtifactType;
  assetId?: string;
  byteSize?: bigint | number;
  checksumSha256?: string;
  errorCode?: string;
  humanMessage?: string;
  jobId?: string;
  metadata?: JsonObject;
  mimeType?: string;
  status: ArtifactStatus;
  storageKey?: string;
  title?: string;
}

export interface VersionDraft {
  artifactRefs?: JsonValue;
  createdBy: ActorType;
  objectId: string;
  objectType: VersionObjectType;
  snapshot: JsonValue;
  sourceJobId?: string;
}

export interface AuditEventDraft {
  actorType: ActorType;
  artifactId?: string;
  eventType: AuditEventType;
  inputId?: string;
  jobId?: string;
  message?: string;
  metadata?: JsonObject;
  versionId?: string;
}

export interface JobTransition {
  errorCode?: string;
  humanMessage?: string;
  retryable?: boolean;
  status: JobStatus;
}
