# Convex migration status

Brief Doc X now uses Convex for the live workspace, business records, realtime document queries, event log/audit delivery, immutable issued versions, PDF jobs, storage URLs, catalog data, and legacy imports. No Supabase client or browser AI provider remains in the active application.

## Implemented phases

- Foundation: domain/application boundaries, ports, event contracts, Convex schema, authenticated access, and architecture test.
- Business data: workspace profile, clients, packages, employees, services, legacy document sets, and server-side sequences.
- Quote/invoice slice: integer minor-unit totals, optimistic revisions, idempotent saves/payments/conversions, concurrent-safe issuance, immutable snapshots, event delivery, and PDF checksum storage.
- Letters/SLAs: employee-letter and SLA document types share the validated draft/issue/version/render pipeline.
- Agent boundary: Convex Agent runs inside the server-side Convex action, uses typed Convex tools and the deployment-managed OpenRouter provider, returns constrained narrative suggestions or clarification results, records agent-run lifecycle events, and cannot issue, pay, delete, or mutate sensitive facts.
- Hardening: bounded render retries, visible job failures, expiry/overdue sweep, checksum-linked artifacts, legacy preview/import with checksum dedupe, sanitised legacy editing, dependency-direction test, and live integration coverage.

## Authentication boundary

Convex Auth v2 now provides email/password sign-in, email validation, password recovery, and session refresh. Public workspace commands use the caller identity; `BRIEF_DOC_X_ALLOW_UNAUTHENTICATED=true` is retained only as an explicit local demo escape hatch. The owner-only AI configuration page is controlled by `BRIEF_DOC_X_OWNER_EMAIL` and exposes provider status/model settings without exposing `OPENROUTER_API_KEY`. The former `BIZDOC_*` environment names remain accepted as migration aliases for existing deployments.

## Legacy import

Open **Import existing data** in the app. Preview reads the old browser records, computes a SHA-256 export key, and sends a validated dry run to Convex. The commit is idempotent, preserves browser originals, deduplicates records, and writes an audit event.
