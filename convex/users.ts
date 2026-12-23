import { internalMutation } from './_generated/server';
import { v } from 'convex/values';

// Convex Auth owns credentials and verified-email state in its components. This
// table is the application-level user anchor required by the auth callbacks.
export const createUserEmailPassword = internalMutation({
  args: {
    method: v.object({
      name: v.literal('emailPassword'),
      profile: v.object({}),
    }),
  },
  returns: v.id('users'),
  handler: async ctx => ctx.db.insert('users', {}),
});
