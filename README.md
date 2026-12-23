<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Brief Doc X

Brief Doc X is a structured business-document workspace. Convex is the backend and source of truth; browser storage is used only as an explicit legacy-import source.

Convex is started separately so backend functions can be validated locally.

## Run Locally

**Prerequisites:** Node.js 22+


1. Install dependencies: `pnpm install`
2. Configure Convex Auth email delivery in the deployment: `pnpm exec convex env set RESEND_API_KEY <resend-key>`, `pnpm exec convex env set SENDER_EMAIL <verified-sender>`, `pnpm exec convex env set SITE_URL <app-url>`, and `pnpm exec convex env set BRIEF_DOC_X_OWNER_EMAIL <owner-email>`.
3. Start the local Convex deployment once: `pnpm convex:check`
4. Run the app: `pnpm dev` and keep `pnpm convex:dev` running in a second terminal.

Authentication uses Convex Auth email/password with email validation and password recovery through Resend. All public workspace functions require a signed-in identity. `BRIEF_DOC_X_ALLOW_UNAUTHENTICATED=true` is retained only as an explicit local demo escape hatch and must not be enabled for production data. The previous `BIZDOC_ALLOW_UNAUTHENTICATED` and `BIZDOC_OWNER_EMAIL` names remain accepted as migration aliases.

The owner-only **AI configuration** page reports whether the deployment-managed OpenRouter key is present and lets the configured owner choose the model id. Drafting calls use OpenRouter from the server-side Convex action; the key is never accepted by the browser or stored in application tables. Configure it server-side with `pnpm exec convex env set OPENROUTER_API_KEY <openrouter-key>` and set a credit limit on the OpenRouter key.

## Architecture foundation

The current Vite prototype is being migrated incrementally toward the architecture defined in [docs/BizDoc-X-PRD.md](docs/BizDoc-X-PRD.md).

- `src/domain` contains framework-independent business rules for money and document lifecycles.
- `src/application` contains use cases and ports.
- `src/infrastructure` contains replaceable event and persistence implementations.
- `src/composition` wires concrete implementations together.
- `convex` contains persistence, realtime queries, the durable event log, idempotent commands, PDF workers, imports, sweeps, and the Convex Agent boundary.
- `tests` covers domain rules, dependency direction, and live Convex flows.

Critical state changes publish versioned event-log records and schedule idempotent audit delivery. Issuance snapshots the authoritative document before queuing PDF rendering; the worker stores a checksum-linked artifact and retries bounded failures.

Run the architecture tests directly with:

```bash
node --test --experimental-strip-types tests/domain.test.ts tests/architecture.test.mjs
```

Run the end-to-end Convex check while the local backend is active:

```bash
node tests/convex.integration.mjs
```
