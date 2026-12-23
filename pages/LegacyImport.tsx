import { useState } from 'react';
import { useMutation } from 'convex/react';
import { api } from '../convex/_generated/api';

// These browser keys are intentionally unchanged: they are the import contract
// for pre-rebrand BizDoc builds and must remain readable during migration.
const LEGACY_BIZDOC_STORAGE_KEYS = {
  clients: 'bizdoc_clients',
  packages: 'bizdoc_item_packages',
  documents: 'bizdoc_saved_document_sets',
  profile: 'bizdoc_company_profile',
  recipient: 'bizdoc_client_details',
  logo: 'bizdoc_company_logo',
  invoiceCounter: 'bizdoc_invoice_counter',
  quoteCounter: 'bizdoc_quote_counter',
} as const;

export function LegacyImport() {
  const migrate = useMutation(api.imports.legacy);
  const [payload, setPayload] = useState<Parameters<typeof migrate>[0] | null>(null);
  const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function preview() {
    setBusy(true);
    try {
      const read = (key: string, fallback: unknown) => { const raw = localStorage.getItem(key); return raw === null ? fallback : JSON.parse(raw); };
      const data = { clients: read(LEGACY_BIZDOC_STORAGE_KEYS.clients, []), packages: read(LEGACY_BIZDOC_STORAGE_KEYS.packages, []), documents: read(LEGACY_BIZDOC_STORAGE_KEYS.documents, []), profile: read(LEGACY_BIZDOC_STORAGE_KEYS.profile, undefined), recipient: read(LEGACY_BIZDOC_STORAGE_KEYS.recipient, { name: '', company: '', address: '' }), logo: localStorage.getItem(LEGACY_BIZDOC_STORAGE_KEYS.logo) ?? undefined, invoiceCounter: Number(localStorage.getItem(LEGACY_BIZDOC_STORAGE_KEYS.invoiceCounter) ?? 1), quoteCounter: Number(localStorage.getItem(LEGACY_BIZDOC_STORAGE_KEYS.quoteCounter) ?? 1) };
      const bytes = new TextEncoder().encode(JSON.stringify(data)); const digest = await crypto.subtle.digest('SHA-256', bytes);
      const key = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
      const next = { ...data, key, dryRun: true }; const result = await migrate(next); setPayload(next); setMessage(`${result.count} records found. Existing matching records will be preserved.`);
    } catch { setMessage('Unable to read or validate the legacy data. Your browser data has not been changed.'); } finally { setBusy(false); }
  }
  async function commit() { if (!payload) return; setBusy(true); try { const result = await migrate({ ...payload, dryRun: false }); setMessage(`Import complete: ${result.count} records. Browser originals are preserved.`); setPayload(null); } catch { setMessage('Import failed. Original browser data is preserved.'); } finally { setBusy(false); } }
  return <section className="studio-page import-page bg-white p-6 rounded-xl"><span className="section-kicker">03 / BRING IT WITH YOU</span><h1 className="text-2xl mb-4">Import existing browser data</h1><p>Preview your original browser records before bringing them into the shared workspace.</p><div className="flex flex-wrap gap-3 mt-5"><button disabled={busy} onClick={preview} className="button-primary">Preview import</button>{payload && <button disabled={busy} onClick={commit} className="button-quiet">Import records</button>}</div><p role="status" className="studio-feedback-inline">{message}</p></section>;
}
