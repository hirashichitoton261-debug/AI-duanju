import {
  ActorType,
  AuditEventType,
  VersionObjectType,
  nextVersionNo
} from "@ai-duanju/domain";
import type { VersionDraft } from "@ai-duanju/domain";
import { toPrismaJson } from "./json.js";
import type { RepositoryDb } from "./types.js";

export class VersionRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(projectId: string, draft: VersionDraft) {
    const existing = await this.db.version.findMany({
      select: { versionNo: true },
      where: {
        objectId: draft.objectId,
        objectType: draft.objectType,
        projectId
      }
    });

    const version = await this.db.version.create({
      data: {
        artifactRefs: toPrismaJson(draft.artifactRefs),
        createdBy: draft.createdBy,
        objectId: draft.objectId,
        objectType: draft.objectType,
        projectId,
        snapshot: toPrismaJson(draft.snapshot) ?? {},
        sourceJobId: draft.sourceJobId,
        versionNo: nextVersionNo(existing.map(({ versionNo }) => versionNo))
      }
    });

    await this.db.auditEvent.create({
      data: {
        actorType: draft.createdBy,
        eventType: AuditEventType.VersionCreated,
        metadata: toPrismaJson({
          objectId: draft.objectId,
          objectType: draft.objectType,
          versionNo: version.versionNo
        }),
        projectId,
        versionId: version.id
      }
    });

    return version;
  }

  async setCurrent(projectId: string, versionId: string) {
    const version = await this.db.version.findFirstOrThrow({
      where: {
        id: versionId,
        projectId
      }
    });

    const data = currentPointerUpdate(version.objectType, version.id);
    const project = await this.db.project.update({
      data,
      where: { id: projectId }
    });

    await this.db.auditEvent.create({
      data: {
        actorType: ActorType.User,
        eventType: AuditEventType.VersionSetCurrent,
        metadata: toPrismaJson({
          objectId: version.objectId,
          objectType: version.objectType,
          versionNo: version.versionNo
        }),
        projectId,
        versionId: version.id
      }
    });

    return project;
  }

  async createAndSetCurrent(projectId: string, draft: VersionDraft) {
    const version = await this.create(projectId, draft);
    await this.setCurrent(projectId, version.id);
    return version;
  }
}

function currentPointerUpdate(objectType: VersionObjectType, versionId: string) {
  if (objectType === VersionObjectType.Plan) {
    return { currentPlanVersionId: versionId };
  }

  if (objectType === VersionObjectType.Script) {
    return { currentScriptVersionId: versionId };
  }

  if (objectType === VersionObjectType.Artifact) {
    return { currentSampleArtifactVersionId: versionId };
  }

  return {};
}
