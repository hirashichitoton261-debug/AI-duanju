# AI-duanju

Baseline repository for Multica issue VIB-9.

This repository has been initialized only with project hygiene files so the
workspace can pass repository access checks before requirements, design, and
implementation work begins.

## Development

This repository uses a small TypeScript workspace:

- `packages/domain` keeps product states, DTOs, and business invariants.
- `packages/db` keeps the Prisma schema, migrations, client, and repository
  APIs.

Useful commands:

```sh
npm install
npm run db:generate
npm run db:validate
npm run typecheck
npm test
```

The VIB-10 schema foundation intentionally does not connect real AI or video
providers, does not add login or account isolation, and does not implement
platform scraping or publishing workflows.
