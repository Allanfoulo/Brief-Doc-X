import React, { useState } from 'react';
import { api } from '../convex/_generated/api';
import {
  useCompletePasswordRecovery,
  useCompleteSignUpWithEmailPassword,
  useSignInWithEmailPassword,
  useSignUpWithEmailPassword,
  useStartPasswordRecovery,
} from '@convex-dev/auth/methods/email-password/react';

const authApi = (api as any).auth;

function errorMessage(value: unknown) {
  if (!value || typeof value !== 'object') return 'Something went wrong. Please try again.';
  const error = 'userError' in value && value.userError && typeof value.userError === 'object' && 'error' in value.userError ? String(value.userError.error) : '';
  const messages: Record<string, string> = {
    EMAIL_TAKEN: 'An account already exists for this email. Sign in instead.',
    EMAIL_NOT_FOUND: 'No account was found for that email.',
    INVALID_CREDENTIALS: 'The email or password is incorrect.',
    USER_NOT_FOUND: 'The email or password is incorrect.',
    INVALID_EMAIL: 'Enter a valid email address.',
    PASSWORD_TOO_SHORT: 'Use a longer password.',
    PASSWORD_TOO_LONG: 'Use a shorter password.',
    PASSWORD_TOO_COMMON: 'Choose a less common password.',
    RATE_LIMITED: 'Too many attempts. Wait a moment and try again.',
    INVALID_CHALLENGE: 'This recovery link has expired or was already used.',
    INCORRECT_CODE: 'That recovery code is incorrect.',
  };
  return messages[error] ?? 'Something went wrong. Please try again.';
}

const EmailValidation: React.FC<{ code: string }> = ({ code }) => {
  const state = useCompleteSignUpWithEmailPassword(authApi, { emailCode: code });
  return (
    <main className="auth-page">
      <section className="auth-card" aria-live="polite">
        <div className="brand-signal auth-signal">B</div>
        <p className="section-kicker">BRIEF DOC X / EMAIL VALIDATION</p>
        {state.status === 'loading' && <><h1>Confirming your email...</h1><p>We are completing your secure sign-in.</p></>}
        {state.status === 'complete' && <><h1>Email confirmed.</h1><p>Your workspace is ready. This page will continue automatically.</p></>}
        {state.status === 'error' && <><h1>That link could not be used.</h1><p>{errorMessage(state)}</p><a className="button-link" href="/">Return to sign in</a></>}
      </section>
    </main>
  );
};

const PasswordReset: React.FC<{ code: string }> = ({ code }) => {
  const state = useCompletePasswordRecovery(authApi, { emailCode: code });
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  if (state.status === 'loading') return <main className="auth-page"><section className="auth-card"><div className="brand-signal auth-signal">B</div><p className="section-kicker">BRIEF DOC X / PASSWORD RECOVERY</p><h1>Checking your link...</h1><p>We are validating the recovery request.</p></section></main>;
  if (state.status === 'error') return <main className="auth-page"><section className="auth-card"><div className="brand-signal auth-signal">B</div><p className="section-kicker">BRIEF DOC X / PASSWORD RECOVERY</p><h1>This link cannot be used.</h1><p>{errorMessage(state)}</p><a className="button-link" href="/">Return to sign in</a></section></main>;
  if (state.status === 'complete') return <main className="auth-page"><section className="auth-card"><div className="brand-signal auth-signal">B</div><p className="section-kicker">BRIEF DOC X / PASSWORD RECOVERY</p><h1>Password updated.</h1><p>You are signed in. This page will continue automatically.</p></section></main>;
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = await state.completePasswordRecovery({ newPassword: password });
    if (result.status === 'error') setError(errorMessage(result));
  };
  return <main className="auth-page"><section className="auth-card"><div className="brand-signal auth-signal">B</div><p className="section-kicker">BRIEF DOC X / PASSWORD RECOVERY</p><h1>Choose a new password.</h1><form className="auth-form" onSubmit={submit}><label className="brief-label">New password<input className="brief-input" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={event => setPassword(event.target.value)} disabled={state.pending} /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="button-primary" type="submit" disabled={state.pending}>{state.pending ? 'Saving...' : 'Reset password and sign in'}</button></form></section></main>;
};

const AuthForm: React.FC = () => {
  const [mode, setMode] = useState<'signIn' | 'signUp' | 'recover'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const signIn = useSignInWithEmailPassword(authApi);
  const signUp = useSignUpWithEmailPassword(authApi);
  const recovery = useStartPasswordRecovery(authApi);

  const pending = signIn.pending || signUp.pending || recovery.pending;
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (mode === 'recover') {
      const result = await recovery.startPasswordRecovery({ email: email.trim() });
      if (result.success) setSentTo(result.sentTo);
      else setError(errorMessage(result));
      return;
    }
    if (mode === 'signIn') {
      const result = await signIn.signIn({ email: email.trim(), password });
      if (result.status === 'error') setError(errorMessage(result));
      return;
    }
    const result = await signUp.signUp({ email: email.trim(), password });
    if (result.success) setSentTo(email.trim());
    else setError(errorMessage(result));
  };

  if (sentTo) {
    return (
      <main className="auth-page">
        <section className="auth-card" aria-live="polite">
          <div className="brand-signal auth-signal">B</div>
          <p className="section-kicker">BRIEF DOC X / CHECK YOUR INBOX</p>
          <h1>{mode === 'recover' ? 'Check your email.' : 'Confirm your email.'}</h1>
          <p>We sent a link to <strong>{sentTo}</strong>. Open it in this browser to continue.</p>
          <button className="button-quiet" type="button" onClick={() => { setSentTo(''); setMode('signIn'); }}>Back to sign in</button>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand-signal auth-signal">B</div>
        <p className="section-kicker">BRIEF DOC X / BUSINESS DOCUMENT STUDIO</p>
        <h1>{mode === 'signIn' ? 'Welcome back.' : mode === 'recover' ? 'Recover your access.' : 'Create your workspace access.'}</h1>
        <p>{mode === 'signIn' ? 'Sign in to continue to your document workspace.' : mode === 'recover' ? 'We will send a secure password reset link to your verified email.' : 'Use your work email. We will verify it before the first sign-in.'}</p>
        {mode !== 'recover' && <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button type="button" role="tab" aria-selected={mode === 'signIn'} onClick={() => { setMode('signIn'); setError(''); }}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === 'signUp'} onClick={() => { setMode('signUp'); setError(''); }}>Create account</button>
        </div>}
        <form className="auth-form" onSubmit={submit}>
          <label className="brief-label">Email<input className="brief-input" type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} disabled={pending} /></label>
          {mode !== 'recover' && <label className="brief-label">Password<input className="brief-input" type="password" autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'} required minLength={8} value={password} onChange={event => setPassword(event.target.value)} disabled={pending} /></label>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button-primary" type="submit" disabled={pending}>{pending ? 'Working...' : mode === 'signIn' ? 'Sign in' : mode === 'recover' ? 'Send reset link' : 'Create account'}</button>
        </form>
        {mode === 'signIn' && <button className="button-link auth-recovery-link" type="button" onClick={() => { setMode('recover'); setError(''); }}>Forgot your password?</button>}
        {mode === 'recover' && <button className="button-link auth-recovery-link" type="button" onClick={() => { setMode('signIn'); setError(''); }}>Back to sign in</button>}
        <p className="auth-footnote">Your password is handled by Convex Auth and is never sent to Brief Doc X application code.</p>
      </section>
    </main>
  );
};

export const AuthPage: React.FC = () => {
  const code = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('code') ?? '';
  const pathname = typeof window === 'undefined' ? '' : window.location.pathname;
  if (code && pathname.endsWith('/reset-password')) return <PasswordReset code={code} />;
  return code ? <EmailValidation code={code} /> : <AuthForm />;
};
