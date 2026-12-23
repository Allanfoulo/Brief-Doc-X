import { defineApp } from 'convex/server';
import { v } from 'convex/values';
import agent from '@convex-dev/agent/convex.config';
import auth from '@convex-dev/auth/convex.config.js';
import authPassword from '@convex-dev/auth/components/password/convex.config.js';
import authEmail from '@convex-dev/auth/components/email/convex.config.js';
import resend from '@convex-dev/resend/convex.config.js';

const app = defineApp({
  env: {
    RESEND_API_KEY: v.string(),
    SENDER_EMAIL: v.string(),
    SENDER_NAME: v.optional(v.string()),
    SITE_URL: v.optional(v.string()),
    BRIEF_DOC_X_OWNER_EMAIL: v.optional(v.string()),
    BRIEF_DOC_X_ALLOW_UNAUTHENTICATED: v.optional(v.string()),
    // Compatibility aliases for deployments configured before the rebrand.
    BIZDOC_OWNER_EMAIL: v.optional(v.string()),
    BIZDOC_ALLOW_UNAUTHENTICATED: v.optional(v.string()),
    OPENROUTER_API_KEY: v.optional(v.string()),
    OPENROUTER_MODEL: v.optional(v.string()),
  },
});
app.use(agent);
app.use(auth);
app.use(authPassword);
app.use(authEmail);
app.use(resend);

export default app;
