import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// 1. Fake a "200 OK" for missing /api/ calls on GitHub Pages so the app doesn't block you
const originalFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url =
    typeof input === 'string'
      ? input
      : input instanceof Request
        ? input.url
        : '';

  if (url.includes('/api/')) {
    return new Response(
      JSON.stringify({ allowed: true, country: 'IN', ok: true }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  return originalFetch(input, init);
};

// 2. If any image fails to load, swap it to public/logo.png once
window.addEventListener(
  'error',
  (event) => {
    const target = event.target as HTMLImageElement | null;
    if (target && target.tagName === 'IMG' && !target.dataset.fallbackApplied) {
      target.dataset.fallbackApplied = 'true';
      target.src = `${import.meta.env.BASE_URL}logo.png`;
    }
  },
  true
);

// 3. Normal React startup
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
