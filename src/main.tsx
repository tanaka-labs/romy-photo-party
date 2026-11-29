import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { URL_FLAGS } from './config';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// PWA: cache the app shell + bundled assets (never photos). No forced updates mid-party:
// a new service worker only takes over after every tab of the app has been closed.
if ('serviceWorker' in navigator && import.meta.env.PROD && !URL_FLAGS.nosw) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => undefined));
}
