import { initSync, render as renderPdf } from 'takumi-pdf/no-init';
import type { DocumentRenderModel } from './contracts/render-model';
import { documentFooter, StructuredDocument } from './templates/structured-document';

let takumiReady = false;
const pageMargins = { top: 48, right: 48, bottom: 54, left: 48 } as const;

async function ensureTakumiReady() {
  if (takumiReady) return;
  const wasmUrl = process.env.TAKUMI_WASM_URL?.trim();
  if (!wasmUrl) throw new Error('TAKUMI_WASM_URL is not configured for PDF rendering.');
  const response = await fetch(wasmUrl);
  if (!response.ok) throw new Error(`Takumi WASM download failed: HTTP ${response.status}`);
  initSync({ module: await response.arrayBuffer() });
  takumiReady = true;
}

export async function renderDocumentPdf(model: DocumentRenderModel) {
  await ensureTakumiReady();
  return renderPdf(<StructuredDocument model={model} />, {
    size: 'a4',
    margin: pageMargins,
    footer: documentFooter(pageMargins.left),
  });
}
