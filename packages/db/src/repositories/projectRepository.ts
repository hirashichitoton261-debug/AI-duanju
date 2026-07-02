import type { ProjectDraft } from "@ai-duanju/domain";
import type { RepositoryDb } from "./types.js";

export class ProjectRepository {
  constructor(private readonly db: RepositoryDb) {}

  async create(draft: ProjectDraft) {
    return this.db.project.create({
      data: {
        description: draft.description,
        title: draft.title
      }
    });
  }

  async listForWorkspace() {
    return this.db.project.findMany({
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      select: {
        createdAt: true,
        currentPlanVersionId: true,
        currentSampleArtifactVersionId: true,
        currentScriptVersionId: true,
        description: true,
        id: true,
        lastOpenedAt: true,
        title: true,
        updatedAt: true
      }
    });
  }

  async touchLastOpened(projectId: string, at = new Date()) {
    return this.db.project.update({
      data: { lastOpenedAt: at },
      where: { id: projectId }
    });
  }
}
