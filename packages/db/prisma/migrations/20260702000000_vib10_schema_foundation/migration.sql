CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "input_mode" AS ENUM ('idea', 'reference_clip', 'text_file');
CREATE TYPE "source_kind" AS ENUM ('generated_artifact', 'local_asset', 'system', 'uploaded_file', 'user_text');
CREATE TYPE "authorization_type" AS ENUM ('licensed', 'platform_reference', 'public_domain', 'unspecified', 'user_owned');
CREATE TYPE "compliance_result" AS ENUM ('allowed', 'needs_review', 'pending', 'rejected');
CREATE TYPE "script_scope" AS ENUM ('episode', 'segment', 'ten_episode_package');
CREATE TYPE "script_detail_level" AS ENUM ('draft', 'video_ready');
CREATE TYPE "job_type" AS ENUM ('asset_generation', 'cleanup', 'compliance_check', 'export_package', 'plan_generation', 'sample_video_generation', 'script_generation');
CREATE TYPE "job_status" AS ENUM ('cancel_requested', 'cancelled', 'failed_final', 'failed_retryable', 'queued', 'running', 'succeeded');
CREATE TYPE "step_type" AS ENUM ('asset_generation', 'audit_write', 'cleanup', 'compliance_check', 'plan_generation', 'sample_video_generation', 'script_generation', 'storage_write', 'version_create');
CREATE TYPE "step_status" AS ENUM ('cancelled', 'failed', 'pending', 'running', 'succeeded');
CREATE TYPE "artifact_type" AS ENUM ('audio', 'export_archive', 'image', 'input_file', 'input_text', 'log', 'other', 'plan_snapshot', 'reference_clip', 'script_episode', 'script_package', 'script_segment', 'video_sample');
CREATE TYPE "artifact_status" AS ENUM ('available', 'deleted', 'failed', 'missing_file', 'orphaned', 'staged');
CREATE TYPE "version_object_type" AS ENUM ('artifact', 'plan', 'project', 'script');
CREATE TYPE "actor_type" AS ENUM ('system', 'user', 'worker');
CREATE TYPE "audit_event_type" AS ENUM ('artifact_cleaned', 'artifact_deleted', 'artifact_missing', 'compliance_allowed', 'compliance_rejected', 'compliance_review_required', 'job_created', 'job_retry_requested', 'job_status_changed', 'project_created', 'project_saved', 'project_save_failed', 'save_failed', 'storage_write_failed', 'version_created', 'version_create_failed', 'version_set_current');

CREATE TABLE "projects" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "description" TEXT,
  "current_plan_version_id" UUID,
  "current_script_version_id" UUID,
  "current_sample_artifact_version_id" UUID,
  "last_opened_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "project_inputs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "mode" "input_mode" NOT NULL,
  "source_kind" "source_kind" NOT NULL,
  "authorization_type" "authorization_type" NOT NULL,
  "source_uri" TEXT,
  "original_text" TEXT,
  "normalized_text" TEXT,
  "metadata" JSONB,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "project_inputs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "generation_jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "input_id" UUID,
  "parent_job_id" UUID,
  "retry_of_job_id" UUID,
  "job_type" "job_type" NOT NULL,
  "status" "job_status" NOT NULL DEFAULT 'queued',
  "priority" INTEGER NOT NULL DEFAULT 0,
  "attempt_no" INTEGER NOT NULL DEFAULT 0,
  "max_attempts" INTEGER NOT NULL DEFAULT 3,
  "retryable" BOOLEAN NOT NULL DEFAULT true,
  "locked_by" TEXT,
  "locked_until" TIMESTAMPTZ(6),
  "cancel_requested_at" TIMESTAMPTZ(6),
  "error_code" TEXT,
  "human_message" TEXT,
  "payload" JSONB,
  "result" JSONB,
  "available_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "started_at" TIMESTAMPTZ(6),
  "finished_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "generation_jobs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "generation_jobs_attempts_check" CHECK ("attempt_no" >= 0 AND "max_attempts" > 0 AND "attempt_no" <= "max_attempts")
);

CREATE TABLE "compliance_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "input_id" UUID,
  "job_id" UUID,
  "result" "compliance_result" NOT NULL,
  "policy_code" TEXT,
  "reason_code" TEXT,
  "human_message" TEXT,
  "details" JSONB,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "compliance_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "plans" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "input_id" UUID,
  "title" TEXT NOT NULL,
  "premise" TEXT,
  "episodes" JSONB NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "plans_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "plans_episodes_ten_items_check" CHECK (jsonb_typeof("episodes") = 'array' AND jsonb_array_length("episodes") = 10)
);

CREATE TABLE "scripts" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "plan_id" UUID,
  "scope" "script_scope" NOT NULL,
  "episode_no" INTEGER,
  "segment_no" INTEGER,
  "detail_level" "script_detail_level" NOT NULL DEFAULT 'draft',
  "content" JSONB NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "scripts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "scripts_scope_shape_check" CHECK (
    ("scope" = 'ten_episode_package' AND "episode_no" IS NULL AND "segment_no" IS NULL)
    OR ("scope" = 'episode' AND "episode_no" IS NOT NULL AND "segment_no" IS NULL)
    OR ("scope" = 'segment' AND "episode_no" IS NOT NULL AND "segment_no" IS NOT NULL)
  ),
  CONSTRAINT "scripts_episode_range_check" CHECK ("episode_no" IS NULL OR "episode_no" BETWEEN 1 AND 10),
  CONSTRAINT "scripts_segment_range_check" CHECK ("segment_no" IS NULL OR "segment_no" > 0),
  CONSTRAINT "scripts_video_ready_first_three_check" CHECK ("detail_level" <> 'video_ready' OR "episode_no" BETWEEN 1 AND 3)
);

CREATE TABLE "assets" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "source_kind" "source_kind" NOT NULL,
  "authorization_type" "authorization_type" NOT NULL,
  "metadata" JSONB,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "artifacts" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "job_id" UUID,
  "asset_id" UUID,
  "artifact_type" "artifact_type" NOT NULL,
  "status" "artifact_status" NOT NULL DEFAULT 'staged',
  "storage_key" TEXT,
  "mime_type" TEXT,
  "byte_size" BIGINT,
  "checksum_sha256" TEXT,
  "title" TEXT,
  "metadata" JSONB,
  "error_code" TEXT,
  "human_message" TEXT,
  "deleted_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "artifacts_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "artifacts_byte_size_check" CHECK ("byte_size" IS NULL OR "byte_size" >= 0)
);

CREATE TABLE "versions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID NOT NULL,
  "object_type" "version_object_type" NOT NULL,
  "object_id" UUID NOT NULL,
  "version_no" INTEGER NOT NULL,
  "snapshot" JSONB NOT NULL,
  "artifact_refs" JSONB,
  "created_by" "actor_type" NOT NULL,
  "source_job_id" UUID,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "versions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "versions_version_no_check" CHECK ("version_no" > 0)
);

CREATE TABLE "job_steps" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "job_id" UUID NOT NULL,
  "step_type" "step_type" NOT NULL,
  "status" "step_status" NOT NULL DEFAULT 'pending',
  "attempt_no" INTEGER NOT NULL DEFAULT 0,
  "error_code" TEXT,
  "human_message" TEXT,
  "metadata" JSONB,
  "started_at" TIMESTAMPTZ(6),
  "finished_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "job_steps_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "job_steps_attempt_no_check" CHECK ("attempt_no" >= 0)
);

CREATE TABLE "audit_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "project_id" UUID,
  "input_id" UUID,
  "job_id" UUID,
  "artifact_id" UUID,
  "version_id" UUID,
  "actor_type" "actor_type" NOT NULL,
  "event_type" "audit_event_type" NOT NULL,
  "message" TEXT,
  "metadata" JSONB,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "artifacts_storage_key_key" ON "artifacts" ("storage_key");
CREATE UNIQUE INDEX "versions_project_object_version_key" ON "versions" ("project_id", "object_type", "object_id", "version_no");

CREATE INDEX "projects_created_at_idx" ON "projects" ("created_at");
CREATE INDEX "projects_updated_at_idx" ON "projects" ("updated_at");
CREATE INDEX "project_inputs_project_created_idx" ON "project_inputs" ("project_id", "created_at");
CREATE INDEX "project_inputs_project_mode_idx" ON "project_inputs" ("project_id", "mode");
CREATE INDEX "generation_jobs_project_created_idx" ON "generation_jobs" ("project_id", "created_at");
CREATE INDEX "generation_jobs_claim_fields_idx" ON "generation_jobs" ("status", "locked_until", "priority", "created_at");
CREATE INDEX "generation_jobs_claim_queued_idx" ON "generation_jobs" ("priority" DESC, "available_at", "created_at", "id") WHERE "status" = 'queued';
CREATE INDEX "generation_jobs_parent_idx" ON "generation_jobs" ("parent_job_id");
CREATE INDEX "generation_jobs_retry_of_idx" ON "generation_jobs" ("retry_of_job_id");
CREATE INDEX "compliance_events_project_created_idx" ON "compliance_events" ("project_id", "created_at");
CREATE INDEX "compliance_events_project_result_idx" ON "compliance_events" ("project_id", "result");
CREATE INDEX "compliance_events_input_idx" ON "compliance_events" ("input_id");
CREATE INDEX "plans_project_created_idx" ON "plans" ("project_id", "created_at");
CREATE INDEX "scripts_project_created_idx" ON "scripts" ("project_id", "created_at");
CREATE INDEX "scripts_project_scope_idx" ON "scripts" ("project_id", "scope");
CREATE INDEX "assets_project_created_idx" ON "assets" ("project_id", "created_at");
CREATE INDEX "assets_project_source_idx" ON "assets" ("project_id", "source_kind");
CREATE INDEX "artifacts_project_created_idx" ON "artifacts" ("project_id", "created_at");
CREATE INDEX "artifacts_project_status_idx" ON "artifacts" ("project_id", "status");
CREATE INDEX "artifacts_job_idx" ON "artifacts" ("job_id");
CREATE INDEX "artifacts_asset_idx" ON "artifacts" ("asset_id");
CREATE INDEX "versions_project_object_created_idx" ON "versions" ("project_id", "object_type", "object_id", "created_at");
CREATE INDEX "versions_source_job_idx" ON "versions" ("source_job_id");
CREATE INDEX "job_steps_job_created_idx" ON "job_steps" ("job_id", "created_at");
CREATE INDEX "job_steps_job_type_idx" ON "job_steps" ("job_id", "step_type");
CREATE INDEX "audit_events_project_created_idx" ON "audit_events" ("project_id", "created_at");
CREATE INDEX "audit_events_type_created_idx" ON "audit_events" ("event_type", "created_at");
CREATE INDEX "audit_events_job_idx" ON "audit_events" ("job_id");
CREATE INDEX "audit_events_version_idx" ON "audit_events" ("version_id");

ALTER TABLE "project_inputs" ADD CONSTRAINT "project_inputs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "generation_jobs" ADD CONSTRAINT "generation_jobs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "generation_jobs" ADD CONSTRAINT "generation_jobs_input_id_fkey" FOREIGN KEY ("input_id") REFERENCES "project_inputs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "generation_jobs" ADD CONSTRAINT "generation_jobs_parent_job_id_fkey" FOREIGN KEY ("parent_job_id") REFERENCES "generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "generation_jobs" ADD CONSTRAINT "generation_jobs_retry_of_job_id_fkey" FOREIGN KEY ("retry_of_job_id") REFERENCES "generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "compliance_events" ADD CONSTRAINT "compliance_events_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "compliance_events" ADD CONSTRAINT "compliance_events_input_id_fkey" FOREIGN KEY ("input_id") REFERENCES "project_inputs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "compliance_events" ADD CONSTRAINT "compliance_events_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "plans" ADD CONSTRAINT "plans_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "plans" ADD CONSTRAINT "plans_input_id_fkey" FOREIGN KEY ("input_id") REFERENCES "project_inputs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "scripts" ADD CONSTRAINT "scripts_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "scripts" ADD CONSTRAINT "scripts_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "assets" ADD CONSTRAINT "assets_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "artifacts" ADD CONSTRAINT "artifacts_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "artifacts" ADD CONSTRAINT "artifacts_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "artifacts" ADD CONSTRAINT "artifacts_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "versions" ADD CONSTRAINT "versions_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "versions" ADD CONSTRAINT "versions_source_job_id_fkey" FOREIGN KEY ("source_job_id") REFERENCES "generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "job_steps" ADD CONSTRAINT "job_steps_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "generation_jobs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_input_id_fkey" FOREIGN KEY ("input_id") REFERENCES "project_inputs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "generation_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_artifact_id_fkey" FOREIGN KEY ("artifact_id") REFERENCES "artifacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "projects" ADD CONSTRAINT "projects_current_plan_version_id_fkey" FOREIGN KEY ("current_plan_version_id") REFERENCES "versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "projects" ADD CONSTRAINT "projects_current_script_version_id_fkey" FOREIGN KEY ("current_script_version_id") REFERENCES "versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "projects" ADD CONSTRAINT "projects_current_sample_artifact_version_id_fkey" FOREIGN KEY ("current_sample_artifact_version_id") REFERENCES "versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE OR REPLACE FUNCTION reject_version_updates()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'versions are immutable; create a new version and update project current pointers instead';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER versions_are_immutable
BEFORE UPDATE ON "versions"
FOR EACH ROW EXECUTE FUNCTION reject_version_updates();
