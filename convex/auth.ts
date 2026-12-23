import { components, internal } from './_generated/api';
import { setupConvexAuth } from '@convex-dev/auth/server';
import { setupEmailPassword } from '@convex-dev/auth/methods/email-password/server';

// The generated component API is refreshed by `convex codegen`. Keeping this
// narrow cast here lets the rest of the application remain type-safe before a
// developer has connected this checkout to its Convex deployment.
const authComponents = components as unknown as {
  auth: Parameters<typeof setupConvexAuth>[0]['component'];
  authEmail: Parameters<typeof setupEmailPassword>[1]['component'];
  authPassword: Parameters<typeof setupEmailPassword>[1]['passwordComponent'];
  resend: { lib: { sendEmail: Parameters<typeof setupEmailPassword>[1]['emailSender']['sendEmail'] } };
};
const authInternal = internal as any;

const auth = setupConvexAuth({ component: authComponents.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

const siteUrl = process.env.SITE_URL?.trim() || 'http://localhost:5173';
const senderEmail = process.env.SENDER_EMAIL?.trim() || 'auth@example.com';
const senderName = process.env.SENDER_NAME?.trim() || 'Brief Doc X';

export const {
  signUpWithEmailPassword,
  completeSignUpWithEmailPassword,
  signInWithEmailPassword,
  changePassword,
  startChangeEmail,
  completeChangeEmail,
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
} = setupEmailPassword(auth, {
  component: authComponents.authEmail,
  passwordComponent: authComponents.authPassword,
  emailSender: {
    kind: 'resend',
    sendEmail: authComponents.resend.lib.sendEmail,
    apiKey: process.env.RESEND_API_KEY?.trim() || '',
    from: `${senderName} <${senderEmail}>`,
  },
  urls: {
    signUp: `${siteUrl}/validate-email`,
    changeEmail: `${siteUrl}/confirm-email-change`,
    recovery: `${siteUrl}/reset-password`,
  },
}).attachUserCallbacks({
  createUser: authInternal.users.createUserEmailPassword,
});
