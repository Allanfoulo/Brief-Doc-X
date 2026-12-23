
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './src/styles/studio.css';
import { ConvexReactClient } from 'convex/react';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { api } from './convex/_generated/api';
const url = import.meta.env.VITE_CONVEX_URL;
const convex = url ? new ConvexReactClient(url) : null;
const authApi = (api as any).auth;

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    {convex ? <ConvexAuthProvider client={convex} api={authApi}><App /></ConvexAuthProvider> : <p>Configure VITE_CONVEX_URL and start the Convex backend.</p>}
  </React.StrictMode>
);
