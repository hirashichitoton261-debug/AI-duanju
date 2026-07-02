# VIB-10 Schema Foundation

This issue establishes the durable data boundary for the MVP. PostgreSQL plus
local persistent storage are the first version's source of truth. Browser
storage is only for UI convenience data such as recently opened projects.

## Scope

- Prisma schema and migration for projects, inputs, compliance events, plans,
  scripts, assets, generation jobs, job steps, artifacts, versions, and audit
  events.
- Repository APIs for creating the minimum durable records needed by later
  storage, compliance, worker, UI, and E2E tasks.
- Domain rules for ten-episode plans, compliance gating, job retry states, and
  immutable version snapshots.

## Explicit Non-Goals

- No real AI, video, storage-provider, or publishing-provider integration.
- No UI pages, route handlers, worker execution loop, or E2E automation.
- No login, `user_id`, multi-tenant account isolation, platform scraping,
  automatic publishing, account matrix management, traffic manipulation, review
  bypass, or revenue promises.

## Version Rule

Rows in `versions` are append-only snapshots. The migration installs a trigger
that rejects updates to snapshot identity and content fields. Marking something
as current is represented by changing a pointer on `projects`, not by modifying
the historical version payload.
