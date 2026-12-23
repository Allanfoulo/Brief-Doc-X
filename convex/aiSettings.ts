import { internalQuery, mutation, query } from './_generated/server';
import { v } from 'convex/values';
import { isConfiguredOwner, requireOwner, requireWorkspaceAccess } from './access';

const DEFAULT_MODEL = 'openai/gpt-4o-mini';
const SETTINGS_KEY = 'default';

function configuredModel() {
  return process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODEL;
}

export const get = query({
  args: {},
  handler: async ctx => {
    const identity = await requireWorkspaceAccess(ctx);
    const saved = await ctx.db.query('aiSettings').withIndex('by_key', q => q.eq('key', SETTINGS_KEY)).unique();
    return {
      canManage: isConfiguredOwner(identity?.email),
      provider: saved?.provider ?? 'openrouter',
      model: saved?.model ?? configuredModel(),
      hasApiKey: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
    };
  },
});

export const setModel = mutation({
  args: { model: v.string() },
  handler: async (ctx, args) => {
    const identity = await requireOwner(ctx);
    const model = args.model.trim();
    if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{1,119}$/.test(model)) throw new Error('Enter a valid OpenRouter model id.');
    const saved = await ctx.db.query('aiSettings').withIndex('by_key', q => q.eq('key', SETTINGS_KEY)).unique();
    const data = { key: SETTINGS_KEY, provider: 'openrouter' as const, model, updatedAt: Date.now(), updatedBy: identity.email ?? identity.tokenIdentifier };
    if (saved) await ctx.db.patch(saved._id, data);
    else await ctx.db.insert('aiSettings', data);
    return data;
  },
});

export const forAgent = internalQuery({
  args: {},
  handler: async ctx => {
    const saved = await ctx.db.query('aiSettings').withIndex('by_key', q => q.eq('key', SETTINGS_KEY)).unique();
    return { provider: 'openrouter' as const, model: saved?.model ?? configuredModel() };
  },
});
