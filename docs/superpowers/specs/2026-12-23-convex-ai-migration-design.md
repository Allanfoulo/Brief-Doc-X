# Convex AI migration design

## Goal

Replace the Mastra runtime used by `convex/assistant.ts` with Convex Agent while preserving the current Brief Doc X drafting experience and the existing `api.assistant.draft` response contract.

The migration is intentionally incremental. The assistant remains a drafting and suggestion boundary; it may not issue documents, calculate authoritative totals, change payment data, or bypass existing Convex mutations.

## Current boundary

The frontend calls `api.assistant.draft`. The Convex action currently creates a Mastra agent, exposes typed read/create tools, asks for a Zod-validated suggestion object, filters returned IDs against tool results, and records an agent-run lifecycle event. The UI consumes only the constrained suggestion envelope.

## Target architecture

- Add the official Convex Agent component and configure it in `convex/convex.config.ts`.
- Use `@convex-dev/agent` with the Convex AI SDK provider and the existing Convex action runtime.
- Rebuild the existing tools with Convex Agent `createTool`, preserving their read-only data boundaries and typed draft mutations.
- Use a short-lived persisted Agent thread per drafting request. This keeps the current one-shot UI behavior while making conversation history available for a later chat/memory phase.
- Use AI SDK structured output with the existing `suggestion` schema, then keep the existing verification that a returned document ID and source IDs came from tool results.
- Keep `agentRuns` as the application-level audit record. Convex Agent message storage is an additional operational trace, not a replacement for domain events.
- Use the Convex AI Gateway as the provider boundary for this migration. A direct provider-key fallback is deliberately deferred so the deployment has one auditable model path and no browser or action-local provider credentials.

## Migration scope

In scope:

1. Install the Convex Agent, AI SDK provider, AI SDK, and Zod-compatible dependencies.
2. Configure the Agent component and refresh its generated API bindings when the selected Convex deployment is accessible. Until then, the checked-in generic component proxy remains type-cast at the integration boundary and will be replaced by normal codegen output.
3. Replace Mastra imports, processors, agent construction, and tool definitions in `convex/assistant.ts`.
4. Preserve the existing public action args, result envelope, safety checks, tool restrictions, and document mutation boundaries.
5. Remove the Mastra dependency and update project documentation/configuration.
6. Keep the PDF footer fix already present on this feature branch.

Out of scope for this first migration:

- A new chat UI or user-visible thread browser.
- Authentication and per-user thread authorization; the current shared development mode remains unchanged.
- Approval-gated tools; the current assistant continues to create drafts only.
- RAG over uploaded files or a separate workflow engine.

## Failure behavior

- Missing Gateway/model access follows the existing retryable action error; no local provider key is required or exposed.
- Model/tool failures finish the existing `agentRuns` record as failed and return the existing retryable error.
- Structured-output validation remains mandatory; an unverified document ID downgrades to clarification rather than being trusted.
- Existing Convex mutation validation remains authoritative for all writes.

## Verification

- TypeScript compilation and the existing unit/architecture tests must pass.
- Once Convex deployment access is available, functions must deploy successfully and generate typed `components.agent` bindings.
- The existing Convex integration test must continue to reject unsafe prompts, unsupported types, and unverified writes.
- A live development invocation should prove a safe drafting request can return the same suggestion envelope when a model provider is configured.
