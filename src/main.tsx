import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const LOGO_URL = 'https://garvsuri5-del.github.io/Alfaaz.lavz/logo.png';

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

const patchImg = (img: HTMLImageElement) => {
  const src = img.getAttribute('src') || '';
  if (src.startsWith('/assets/')) {
    img.src = `/Alfaaz.lavz${src}`;
  }
  if (!img.dataset.alfaazBound) {
    img.dataset.alfaazBound = 'true';
    img.addEventListener(
      'error',
      () => {
        if (img.dataset.alfaazRetried) return;
        img.dataset.alfaazRetried = 'true';
        img.src = LOGO_URL;
      },
      { once: true }
    );
  }
  if (img.complete && img.naturalWidth === 0 && !img.dataset.alfaazRetried) {
    img.dataset.alfaazRetried = 'true';
    img.src = LOGO_URL;
  }
};

document.addEventListener(
  'error',
  (event) => {
    const target = event.target;
    if (target instanceof HTMLImageElement) {
      patchImg(target);
    }
  },
  true
);

const scanImages = () => {
  document.querySelectorAll('img').forEach((node) => {
    if (node instanceof HTMLImageElement) patchImg(node);
  });
};

scanImages();
new MutationObserver(scanImages).observe(document.documentElement, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ['src'],
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
