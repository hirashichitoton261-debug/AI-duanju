import type { PrismaClient } from "../client.js";
import { ArtifactRepository } from "./artifactRepository.js";
import { AssetRepository } from "./assetRepository.js";
import { AuditEventRepository } from "./auditEventRepository.js";
import { ComplianceRepository } from "./complianceRepository.js";
import { GenerationJobRepository } from "./generationJobRepository.js";
import { PlanRepository } from "./planRepository.js";
import { ProjectInputRepository } from "./projectInputRepository.js";
import { ProjectRepository } from "./projectRepository.js";
import { ScriptRepository } from "./scriptRepository.js";
import type { RepositoryDb } from "./types.js";
import { VersionRepository } from "./versionRepository.js";

export function createRepositories(db: RepositoryDb) {
  return {
    artifacts: new ArtifactRepository(db),
    assets: new AssetRepository(db),
    auditEvents: new AuditEventRepository(db),
    compliance: new ComplianceRepository(db),
    generationJobs: new GenerationJobRepository(db),
    plans: new PlanRepository(db),
    projectInputs: new ProjectInputRepository(db),
    projects: new ProjectRepository(db),
    scripts: new ScriptRepository(db),
    versions: new VersionRepository(db)
  };
}

export class RepositoryRegistry {
  constructor(private readonly db: PrismaClient) {}

  repositories() {
    return createRepositories(this.db);
  }

  async transaction<T>(
    handler: (repositories: ReturnType<typeof createRepositories>) => Promise<T>
  ): Promise<T> {
    return this.db.$transaction((tx) => handler(createRepositories(tx)));
  }
}
