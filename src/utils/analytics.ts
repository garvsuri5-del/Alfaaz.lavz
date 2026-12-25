export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  landingPath?: string;
  capturedAt?: string;
}

const UTM_STORAGE_KEY = 'alfaaz-utm-attribution';
const COOKIE_CONSENT_KEY = 'alfaaz-cookie-consent';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;

function sanitizeUtmVal(val: string | null): string | undefined {
  if (!val) return undefined;
  const clean = val.replace(/[<>]/g, '').trim().slice(0, 80);
  return clean || undefined;
}

export function captureUtmFromLocation(): UtmAttribution {
  if (typeof window === 'undefined') return {};

  const params = new URLSearchParams(window.location.search);
  const parsed: UtmAttribution = {};
  let hasAnyUtm = false;

  for (const key of UTM_KEYS) {
    const cleaned = sanitizeUtmVal(params.get(key));
    if (cleaned) {
      parsed[key] = cleaned;
      hasAnyUtm = true;
    }
  }

  if (hasAnyUtm) {
    parsed.landingPath = window.location.pathname.slice(0, 80) || '/';
    parsed.capturedAt = new Date().toISOString();
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(parsed));
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (consent === 'accepted') {
        localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch {
      // Ignore storage quota errors
    }
    return parsed;
  }

  return getStoredUtm();
}

export function getStoredUtm(): UtmAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const raw =
      sessionStorage.getItem(UTM_STORAGE_KEY) || localStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UtmAttribution;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function formatUtmSummary(utm: UtmAttribution): string | null {
  const parts = [utm.utm_source, utm.utm_medium, utm.utm_campaign].filter(Boolean);
  return parts.length > 0 ? parts.join(' / ') : null;
}
