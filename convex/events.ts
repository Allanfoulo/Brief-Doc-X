import { internalMutation, query, type MutationCtx } from './_generated/server';
import { internal } from './_generated/api';
import { v } from 'convex/values';
import { requireWorkspaceAccess } from './access';

// Keep the old helper name for the existing command modules while making the
// access boundary real. The unauthenticated path remains an explicit local
// escape hatch for the demo deployment only.
export async function requireDevelopment(ctx: Parameters<typeof requireWorkspaceAccess>[0]) {
  return requireWorkspaceAccess(ctx);
}
export async function recordEvent(ctx: MutationCtx, eventType: string, aggregateId: string, correlationId = aggregateId) {
  const eventId = await ctx.db.insert('events', { eventType, version: 1, aggregateId, occurredAt: Date.now(), correlationId, delivered: false });
  await ctx.scheduler.runAfter(0, internal.events.deliver, { eventId });
}
export const deliver = internalMutation({ args: { eventId: v.id('events') }, handler: async (ctx, { eventId }) => {
  const event = await ctx.db.get(eventId);
  if (!event || event.delivered) return;
  const audit = await ctx.db.query('audit').withIndex('by_event', q => q.eq('eventId', eventId)).unique();
  if (!audit) await ctx.db.insert('audit', { eventId, action: event.eventType, entityId: event.aggregateId, occurredAt: event.occurredAt });
  await ctx.db.patch(eventId, { delivered: true });
}});
export const recent = query({ args: {}, handler: async ctx => { await requireDevelopment(ctx); return ctx.db.query('audit').order('desc').take(100); } });
