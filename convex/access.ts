type AuthContext = {
  auth: {
    getUserIdentity: () => Promise<{ email?: string; tokenIdentifier: string } | null>;
  };
};

function configuredOwnerEmail() {
  return process.env.BRIEF_DOC_X_OWNER_EMAIL?.trim().toLowerCase()
    || process.env.BIZDOC_OWNER_EMAIL?.trim().toLowerCase()
    || null;
}

export async function requireWorkspaceAccess(ctx: AuthContext) {
  const identity = await ctx.auth.getUserIdentity();
  if (identity) return identity;
  if (process.env.BRIEF_DOC_X_ALLOW_UNAUTHENTICATED === 'true' || process.env.BIZDOC_ALLOW_UNAUTHENTICATED === 'true') return null;
  throw new Error('Authentication required. Sign in to access this workspace.');
}

export async function requireOwner(ctx: AuthContext) {
  const identity = await ctx.auth.getUserIdentity();
  const ownerEmail = configuredOwnerEmail();
  if (!identity || !ownerEmail || identity.email?.trim().toLowerCase() !== ownerEmail) {
    throw new Error('Owner access is required for this setting.');
  }
  return identity;
}

export function isConfiguredOwner(email: string | undefined) {
  const ownerEmail = configuredOwnerEmail();
  return Boolean(ownerEmail && email?.trim().toLowerCase() === ownerEmail);
}
