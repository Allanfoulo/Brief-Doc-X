import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../convex/_generated/api';

const settingsApi = (api as any).aiSettings;

export const AISettingsPage: React.FC = () => {
  const settings = useQuery(settingsApi.get);
  const saveModel = useMutation(settingsApi.setModel);
  const [model, setModel] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings?.model) setModel(settings.model);
  }, [settings?.model]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await saveModel({ model });
      setMessage('Model preference saved.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save the model preference.');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <p role="status" className="connection-state">Loading AI configuration…</p>;
  if (!settings.canManage) {
    return <section className="studio-page settings-page"><p className="section-kicker">OWNER SETTINGS</p><h1>AI configuration</h1><p className="settings-callout">This area is limited to the configured Brief Doc X owner.</p></section>;
  }

  return (
    <section className="studio-page settings-page">
      <p className="section-kicker">OWNER SETTINGS / INTELLIGENCE</p>
      <h1>AI configuration</h1>
      <p className="settings-lede">Control the model used by the drafting assistant without exposing provider credentials to workspace users.</p>
      <div className="settings-grid">
        <article className="settings-card">
          <p className="section-kicker">PROVIDER</p>
          <h2>OpenRouter</h2>
          <p className="settings-copy">The API key is managed as a Convex deployment environment variable. It is never accepted by this page and never stored in the application database.</p>
          <p className="settings-copy">Draft requests and the records retrieved by the assistant are sent to OpenRouter. The current tools exclude banking details, salary values, and authoritative totals.</p>
          <p className="settings-copy">Draft requests and the records retrieved by the assistant are sent to OpenRouter. The current tools exclude banking details, salary values, and authoritative totals.</p>
          <div className={`settings-status ${settings.hasApiKey ? 'is-ready' : 'is-missing'}`}><span aria-hidden="true" />{settings.hasApiKey ? 'Deployment key detected' : 'Deployment key not configured'}</div>
        </article>
        <article className="settings-card">
          <p className="section-kicker">MODEL ROUTING</p>
          <h2>Default model</h2>
          <form className="settings-form" onSubmit={submit}>
            <label className="brief-label">OpenRouter model id<input className="brief-input" value={model} onChange={event => setModel(event.target.value)} placeholder="openai/gpt-4o-mini" required /></label>
            <p className="form-help">Use the model id shown in OpenRouter’s model catalog. The owner controls this setting for the whole deployment.</p>
            {message && <p className="settings-message" role="status">{message}</p>}
            <button className="button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save model'}</button>
          </form>
        </article>
      </div>
    </section>
  );
};
