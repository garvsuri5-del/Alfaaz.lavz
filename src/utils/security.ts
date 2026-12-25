export interface IndiaAccessInput {
  hostname?: string;
  search?: string;
  serverCountry?: string | null;
  clientTimeZone?: string | null;
}

export interface IndiaAccessResult {
  allowed: boolean;
  reason:
    | 'query-override-outside'
    | 'query-override-in'
    | 'preview-allow'
    | 'server-country-in'
    | 'server-country-blocked'
    | 'timezone-in'
    | 'timezone-blocked'
    | 'default-allow';
}

const INDIA_TIMEZONES = new Set(['asia/kolkata', 'asia/calcutta']);

export function isLocalOrPreviewHost(hostname?: string): boolean {
  if (!hostname) return false;
  const host = hostname.toLowerCase().trim();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.run.app') ||
    host.endsWith('.local')
  );
}

/**
 * Determines whether the visitor should view the Alfaaz Platform experience
 * or the custom India-only 404 page.
 *
 * Preview override support:
 * - `?region=outside` forces the custom 404 view for verification.
 * - `?region=in` forces the main platform view.
 *
 * Preview & local hosts default to allowed unless `?region=outside` is explicitly set,
 * so development previews never accidentally lock out.
 */
export function evaluateIndiaAccess(input: IndiaAccessInput): IndiaAccessResult {
  const params = new URLSearchParams(input.search || '');
  const override = params.get('region')?.toLowerCase().trim();

  if (override === 'outside') {
    return { allowed: false, reason: 'query-override-outside' };
  }
  if (override === 'in') {
    return { allowed: true, reason: 'query-override-in' };
  }

  const previewHost = isLocalOrPreviewHost(input.hostname);
  const country = (input.serverCountry || '').toUpperCase().trim();

  if (country) {
    if (country === 'IN') {
      return { allowed: true, reason: 'server-country-in' };
    }
    if (!previewHost) {
      return { allowed: false, reason: 'server-country-blocked' };
    }
    return { allowed: true, reason: 'preview-allow' };
  }

  if (previewHost) {
    return { allowed: true, reason: 'preview-allow' };
  }

  const tz = (input.clientTimeZone || '').toLowerCase().trim();
  if (tz) {
    if (INDIA_TIMEZONES.has(tz)) {
      return { allowed: true, reason: 'timezone-in' };
    }
    return { allowed: false, reason: 'timezone-blocked' };
  }

  return { allowed: true, reason: 'default-allow' };
}
