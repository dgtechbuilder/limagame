import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initMixpanel } from './analytics/mixpanel';
import { CrashGuard } from './net/LoadGuard';
import { registerServiceWorker } from './net/offline';
import { reactErrorHooks, startSentry } from './monitoring/sentry';
import './fonts/poppins.css';
import './fonts/twemoji.css';
import './styles.css';

// crash reports (src/monitoring/sentry.ts) start first, so an error on the first screen is still caught
startSentry();

// the icon font (src/fonts/twemoji.css) starts loading at once, so the first emoji on screen is already the pack's
document.fonts?.load('16px "TemoLima Icons"', '🌱').catch(() => {});

// Mixpanel starts on boot (src/analytics/mixpanel.ts): the SDK is fetched alongside the first screen
initMixpanel();

createRoot(document.getElementById('root')!, reactErrorHooks).render(
  <StrictMode>
    <CrashGuard>
      <App />
    </CrashGuard>
  </StrictMode>,
);

// a service worker keeps the game on the phone, so a second visit opens fast and plays on a weak or missing signal
// (public/sw.js, src/net/offline.ts); only in the published game, never in development or design review
registerServiceWorker();
