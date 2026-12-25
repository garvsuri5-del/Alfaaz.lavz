import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { evaluateIndiaAccess } from './src/utils/security.ts';
import { sanitizePlainText, validateSubmission, type FormPayload } from './src/utils/validation.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Configure SESSION_SECRET in environment variables for persistent signing across restarts
const FORM_SIGNING_KEY = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const CONTACT_RECIPIENT_EMAIL = (
  process.env.CONTACT_RECIPIENT_EMAIL || 'Harshit.sa99@gmail.com'
).trim();

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSubmissionTypeTitle(type: FormPayload['type']): string {
  if (type === 'workshop-request') return 'Workshop & MUN Training Request';
  if (type === 'event-collab') return 'Event & Culture Collaboration';
  return 'General Enquiry';
}

function buildInquirySummaryText(
  receiptId: string,
  payload: FormPayload,
  utmSummary: string
): string {
  const lines = [
    `Reference ID: ${receiptId}`,
    `Type: ${getSubmissionTypeTitle(payload.type)}`,
    `Full Name: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `Phone / WhatsApp: ${payload.phone}`,
  ];
  if (payload.institution) lines.push(`Institution / Society: ${payload.institution}`);
  if (payload.preference) lines.push(`Focus / Format: ${payload.preference}`);
  if (payload.experience) lines.push(`Event Idea / Details:\n${payload.experience}`);
  if (payload.message) lines.push(`Message:\n${payload.message}`);
  if (payload.accessPasscode) lines.push(`Invite Code Provided: ${payload.accessPasscode}`);
  if (utmSummary) lines.push(`Attribution (UTM): ${utmSummary}`);
  lines.push(`Submitted At: ${new Date().toISOString()}`);
  return lines.join('\n');
}

function buildMailtoUrl(receiptId: string, payload: FormPayload, utmSummary: string): string {
  const subject = `[Alfaaz Query ${receiptId}] ${getSubmissionTypeTitle(payload.type)} — ${payload.fullName}`;
  const body = buildInquirySummaryText(receiptId, payload, utmSummary);
  return `mailto:${encodeURIComponent(CONTACT_RECIPIENT_EMAIL)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

async function sendInquiryEmail(
  receiptId: string,
  payload: FormPayload,
  utmSummary: string
): Promise<{ delivered: boolean }> {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const port = Number(process.env.SMTP_PORT || 465);

  if (!host || !user || !pass) {
    return { delivered: false };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    const typeTitle = getSubmissionTypeTitle(payload.type);
    const subject = `[Alfaaz Query ${receiptId}] ${typeTitle} — ${payload.fullName}`;
    const textBody = buildInquirySummaryText(receiptId, payload, utmSummary);
    const fromAddress = (process.env.MAIL_FROM || `Alfaaz Platform <${user}>`).trim();

    const htmlRows: Array<[string, string]> = [
      ['Reference ID', receiptId],
      ['Inquiry Type', typeTitle],
      ['Full Name', payload.fullName],
      ['Email', payload.email],
      ['Phone / WhatsApp', payload.phone],
    ];
    if (payload.institution) htmlRows.push(['Institution / Society', payload.institution]);
    if (payload.preference) htmlRows.push(['Focus / Format', payload.preference]);
    if (payload.accessPasscode) htmlRows.push(['Invite Code', payload.accessPasscode]);
    if (utmSummary) htmlRows.push(['UTM Attribution', utmSummary]);

    const htmlBody = `
      <div style="font-family:Georgia,serif;background:#08080A;color:#FAFAFA;padding:24px;border-radius:12px;border:1px solid #232328;">
        <h2 style="margin:0 0 8px;color:#EF343B;letter-spacing:0.06em;">ALFAAZ PLATFORM — NEW QUERY</h2>
        <p style="margin:0 0 18px;color:#A6A6AF;font-family:Arial,sans-serif;font-size:13px;">Forwarded to ${escapeHtml(CONTACT_RECIPIENT_EMAIL)}</p>
        <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;">
          ${htmlRows
            .map(
              ([label, val]) => `
            <tr>
              <td style="padding:8px 12px;border-bottom:1px solid #1E1E22;color:#A1A1AA;width:36%;font-weight:bold;">${escapeHtml(label)}</td>
              <td style="padding:8px 12px;border-bottom:1px solid #1E1E22;color:#FAFAFA;">${escapeHtml(val)}</td>
            </tr>`
            )
            .join('')}
        </table>
        ${
          payload.experience
            ? `<div style="margin-top:16px;padding:12px;background:#141414;border:1px solid #2b2b2b;border-radius:8px;">
                <p style="margin:0 0 6px;color:#f44545;font-size:12px;font-weight:bold;text-transform:uppercase;">Event Idea / Details</p>
                <p style="margin:0;white-space:pre-wrap;color:#e5e5e5;font-size:14px;">${escapeHtml(payload.experience)}</p>
              </div>`
            : ''
        }
        ${
          payload.message
            ? `<div style="margin-top:16px;padding:12px;background:#141414;border:1px solid #2b2b2b;border-radius:8px;">
                <p style="margin:0 0 6px;color:#f44545;font-size:12px;font-weight:bold;text-transform:uppercase;">Message</p>
                <p style="margin:0;white-space:pre-wrap;color:#e5e5e5;font-size:14px;">${escapeHtml(payload.message)}</p>
              </div>`
            : ''
        }
      </div>
    `;

    await transporter.sendMail({
      from: fromAddress,
      to: CONTACT_RECIPIENT_EMAIL,
      replyTo: payload.email,
      subject,
      text: textBody,
      html: htmlBody,
    });

    return { delivered: true };
  } catch (err) {
    console.error('Failed to send inquiry email via SMTP:', err instanceof Error ? err.message : 'unknown');
    return { delivered: false };
  }
}

// Blocks vulnerability scanners, headless automation, aggressive scrapers, and bulk AI harvesters
// while leaving legitimate search engines (Googlebot/Bingbot) and social previews able to index public pages.
const BLOCKED_BOT_UA_RE =
  /(sqlmap|nikto|nessus|masscan|nmap|dirbuster|gobuster|wpscan|acunetix|zgrab|python-urllib|python-requests|libwww-perl|scrapy|httrack|curl\/|wget\/|httpx|aiohttp|go-http-client|java\/|apache-httpclient|puppeteer|playwright|selenium|headlesschrome|phantomjs|petalbot|bytespider|semrushbot|ahrefsbot|mj12bot|dotbot|dataforseobot|ccbot|gptbot|claudebot|anthropic-ai|omgili|diffbot|barkrowler|megaindex|blexbot|yandexbot|baiduspider)/i;

// Common exploit/secret probe paths that automated scanners attempt to hit
const EXPLOIT_PROBE_PATH_RE =
  /(^\/\.env|^\/\.git|^\/\.aws|^\/\.htaccess|^\/wp-admin|^\/wp-login\.php|^\/wp-content|^\/xmlrpc\.php|^\/phpmyadmin|^\/adminer|^\/composer\.(json|lock)|^\/config\.php|^\/actuator|^\/server-status|^\/\.well-known\/acme-challenge\/)/i;

interface RateEntry {
  timestamps: number[];
}

const apiRateMap = new Map<string, RateEntry>();
const tokenRateMap = new Map<string, RateEntry>();
const submissionRateMap = new Map<string, RateEntry>();
const violationRateMap = new Map<string, RateEntry>();
const ipCooldownMap = new Map<string, number>();
const usedFormTokens = new Map<string, number>();

const API_RATE_WINDOW_MS = 60 * 1000;
const MAX_API_REQUESTS_PER_WINDOW = 60;

const TOKEN_RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_TOKEN_REQUESTS_PER_WINDOW = 20;

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 8;
const MIN_FORM_DWELL_MS = 1200;

const VIOLATION_WINDOW_MS = 10 * 60 * 1000;
const MAX_VIOLATIONS_BEFORE_COOLDOWN = 6;
const IP_COOLDOWN_MS = 15 * 60 * 1000;
const MAX_LINKS_IN_TEXT = 4;

interface StoredSubmission {
  receiptId: string;
  type: FormPayload['type'];
  fullName: string;
  email: string;
  preference?: string;
  utmSource?: string;
  utmCampaign?: string;
  createdAt: string;
}

const recentSubmissions: StoredSubmission[] = [];

const formTelemetry = {
  totalAttempts: 0,
  successCount: 0,
  errorCount: 0,
};

function pruneRateMap(map: Map<string, RateEntry>, windowMs: number) {
  if (map.size < 250) return;
  const now = Date.now();
  for (const [key, entry] of map.entries()) {
    const active = entry.timestamps.filter((t) => now - t < windowMs);
    if (active.length === 0) {
      map.delete(key);
    } else {
      entry.timestamps = active;
    }
  }
}

function checkSlidingLimit(
  map: Map<string, RateEntry>,
  key: string,
  windowMs: number,
  maxRequests: number
): boolean {
  pruneRateMap(map, windowMs);
  const now = Date.now();
  const entry = map.get(key) || { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);
  if (entry.timestamps.length >= maxRequests) {
    map.set(key, entry);
    return false;
  }
  entry.timestamps.push(now);
  map.set(key, entry);
  return true;
}

function recordSecurityViolation(ip: string) {
  const allowed = checkSlidingLimit(
    violationRateMap,
    ip,
    VIOLATION_WINDOW_MS,
    MAX_VIOLATIONS_BEFORE_COOLDOWN
  );
  if (!allowed) {
    ipCooldownMap.set(ip, Date.now() + IP_COOLDOWN_MS);
  }
}

function isIpOnCooldown(ip: string): boolean {
  const until = ipCooldownMap.get(ip);
  if (!until) return false;
  if (Date.now() >= until) {
    ipCooldownMap.delete(ip);
    return false;
  }
  return true;
}

function pruneExpiryMap(map: Map<string, number>) {
  if (map.size < 300) return;
  const now = Date.now();
  for (const [key, expiresAt] of map.entries()) {
    if (now >= expiresAt) {
      map.delete(key);
    }
  }
}

function countUrlsInText(text: string): number {
  const matches = text.match(/https?:\/\/|www\./gi);
  return matches ? matches.length : 0;
}

function getFormMetricsSnapshot() {
  const { totalAttempts, successCount, errorCount } = formTelemetry;
  const successRate =
    totalAttempts > 0 ? Math.round((successCount / totalAttempts) * 1000) / 10 : 100;
  const errorRate =
    totalAttempts > 0 ? Math.round((errorCount / totalAttempts) * 1000) / 10 : 0;
  return {
    totalAttempts,
    successCount,
    errorCount,
    successRate,
    errorRate,
  };
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function getRequestHost(req: Request): string {
  const forwardedHost = req.headers['x-forwarded-host'];
  const raw =
    typeof forwardedHost === 'string' && forwardedHost.length > 0
      ? forwardedHost.split(',')[0]
      : req.headers.host || '';
  return raw.trim().toLowerCase();
}

function getRequestHostname(req: Request): string {
  const host = getRequestHost(req);
  if (host.startsWith('[')) {
    const end = host.indexOf(']');
    return end > -1 ? host.slice(1, end) : host;
  }
  return host.split(':')[0] || '';
}

function getProxyCountry(req: Request): string | null {
  const candidates = [
    req.headers['cf-ipcountry'],
    req.headers['x-appengine-country'],
    req.headers['x-vercel-ip-country'],
    req.headers['x-country-code'],
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length === 2 && val.trim().toUpperCase() !== 'ZZ') {
      return val.trim().toUpperCase();
    }
  }
  return null;
}

function isSameOriginPost(req: Request): boolean {
  const originHeader = req.headers.origin;
  const refererHeader = req.headers.referer;
  const expectedHost = getRequestHost(req);
  if (!expectedHost) return true;

  const candidate =
    typeof originHeader === 'string' && originHeader.length > 0
      ? originHeader
      : typeof refererHeader === 'string' && refererHeader.length > 0
      ? refererHeader
      : '';

  if (!candidate) {
    return true;
  }

  try {
    const parsed = new URL(candidate);
    return parsed.host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
}

function createSignedFormToken(issuedAtMs: number): string {
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${issuedAtMs}.${nonce}`;
  const sig = crypto.createHmac('sha256', FORM_SIGNING_KEY).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySignedFormToken(token: unknown): { ok: boolean; reason?: string } {
  if (typeof token !== 'string') {
    return { ok: false, reason: 'Missing verification token.' };
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'Invalid verification token format.' };
  }
  const [issuedStr, nonce, sig] = parts;
  const issuedMs = Number(issuedStr);
  if (!Number.isFinite(issuedMs) || !nonce || !sig) {
    return { ok: false, reason: 'Malformed verification token.' };
  }
  const expectedSig = crypto
    .createHmac('sha256', FORM_SIGNING_KEY)
    .update(`${issuedStr}.${nonce}`)
    .digest('hex');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { ok: false, reason: 'Security token mismatch.' };
  }

  const ageMs = Date.now() - issuedMs;
  if (ageMs < 0 || ageMs > 2 * 60 * 60 * 1000) {
    return { ok: false, reason: 'Verification token expired. Please refresh the form.' };
  }
  if (ageMs < MIN_FORM_DWELL_MS) {
    return { ok: false, reason: 'Please take a moment to review the form before submitting.' };
  }
  pruneExpiryMap(usedFormTokens);
  if (usedFormTokens.has(sig)) {
    return { ok: false, reason: 'This form token was already used. Please refresh the form.' };
  }
  return { ok: true };
}

function markFormTokenUsed(token: string) {
  const sig = token.split('.')[2];
  if (!sig) return;
  pruneExpiryMap(usedFormTokens);
  usedFormTokens.set(sig, Date.now() + 2 * 60 * 60 * 1000);
}

function createHumanChallenge(): { prompt: string; token: string } {
  const a = 2 + crypto.randomInt(7);
  const b = 1 + crypto.randomInt(8);
  const answer = a + b;
  const nonce = crypto.randomBytes(6).toString('hex');
  const issuedMs = Date.now();
  const payload = `${issuedMs}.${nonce}.${answer}`;
  const sig = crypto.createHmac('sha256', FORM_SIGNING_KEY).update(payload).digest('hex');
  return {
    prompt: `${a} + ${b}`,
    token: `${issuedMs}.${nonce}.${sig}`,
  };
}

function verifyHumanChallenge(
  token: unknown,
  answerInput: unknown
): { ok: boolean; reason?: string } {
  if (typeof token !== 'string' || typeof answerInput !== 'string' && typeof answerInput !== 'number') {
    return { ok: false, reason: 'Please answer the quick human verification check.' };
  }
  const answerNum = Number(String(answerInput).trim());
  if (!Number.isInteger(answerNum)) {
    return { ok: false, reason: 'Enter a valid number for the human check.' };
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'Human check token expired. Please refresh it.' };
  }
  const [issuedStr, nonce, sig] = parts;
  const issuedMs = Number(issuedStr);
  if (!Number.isFinite(issuedMs) || !nonce || !sig) {
    return { ok: false, reason: 'Invalid human check token.' };
  }
  const ageMs = Date.now() - issuedMs;
  if (ageMs < 0 || ageMs > 2 * 60 * 60 * 1000) {
    return { ok: false, reason: 'Human check expired. Please refresh and try again.' };
  }
  const expectedSig = crypto
    .createHmac('sha256', FORM_SIGNING_KEY)
    .update(`${issuedStr}.${nonce}.${answerNum}`)
    .digest('hex');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { ok: false, reason: 'Incorrect human check answer. Please try again.' };
  }
  return { ok: true };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' ws: wss:; base-uri 'self'; form-action 'self'; frame-ancestors *;"
    );
    next();
  });

  app.use((req: Request, res: Response, next: NextFunction) => {
    const clientIp = getClientIp(req);
    const reqPath = req.path || '';

    if (EXPLOIT_PROBE_PATH_RE.test(reqPath)) {
      recordSecurityViolation(clientIp);
      res.status(404).type('text/plain').send('Not Found');
      return;
    }

    if (isIpOnCooldown(clientIp)) {
      res.setHeader('Retry-After', String(Math.ceil(IP_COOLDOWN_MS / 1000)));
      res.status(429).json({
        ok: false,
        error: 'Access temporarily paused due to automated or repeated requests. Please try again shortly.',
      });
      return;
    }

    const ua = req.headers['user-agent'] || '';
    if (BLOCKED_BOT_UA_RE.test(ua)) {
      recordSecurityViolation(clientIp);
      res.status(403).json({ error: 'Automated scraping or scanning is prohibited.' });
      return;
    }
    next();
  });

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Robots-Tag', 'noindex, noarchive, nosnippet');
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = getClientIp(req);
    const ua = (req.headers['user-agent'] || '').trim();
    if (!ua) {
      recordSecurityViolation(clientIp);
      res.status(403).json({ ok: false, error: 'Browser identification required.' });
      return;
    }
    if (!checkSlidingLimit(apiRateMap, clientIp, API_RATE_WINDOW_MS, MAX_API_REQUESTS_PER_WINDOW)) {
      recordSecurityViolation(clientIp);
      res.status(429).json({ ok: false, error: 'Too many requests. Please slow down.' });
      return;
    }
    next();
  });

  app.use('/assets/aistudio', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Robots-Tag', 'noindex, noarchive, nosnippet');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  app.get('/robots.txt', (_req: Request, res: Response) => {
    res
      .type('text/plain')
      .send(
        [
          'User-agent: *',
          'Disallow: /api/',
          'Disallow: /assets/aistudio/',
          'Allow: /',
          '',
          'User-agent: AhrefsBot',
          'Disallow: /',
          'User-agent: SemrushBot',
          'Disallow: /',
          'User-agent: MJ12bot',
          'Disallow: /',
          'User-agent: Bytespider',
          'Disallow: /',
          'User-agent: PetalBot',
          'Disallow: /',
          'User-agent: GPTBot',
          'Disallow: /',
          'User-agent: CCBot',
          'Disallow: /',
          'User-agent: ClaudeBot',
          'Disallow: /',
          'User-agent: anthropic-ai',
          'Disallow: /',
          'User-agent: DataForSeoBot',
          'Disallow: /',
        ].join('\n')
      );
  });

  app.get('/api/geo-status', (req: Request, res: Response) => {
    const search = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const countryCode = getProxyCountry(req);
    const result = evaluateIndiaAccess({
      hostname: getRequestHostname(req),
      search,
      serverCountry: countryCode,
    });

    if (!result.allowed) {
      res.status(404).json({
        allowed: false,
        status: 404,
        countryCode: countryCode || undefined,
        message: 'Page not found in your region.',
      });
      return;
    }

    res.json({
      allowed: true,
      status: 200,
      countryCode: countryCode || undefined,
    });
  });

  app.get('/api/form-token', (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (
      !checkSlidingLimit(tokenRateMap, clientIp, TOKEN_RATE_WINDOW_MS, MAX_TOKEN_REQUESTS_PER_WINDOW)
    ) {
      res.status(429).json({ error: 'Too many token requests. Please wait a moment.' });
      return;
    }
    const challenge = createHumanChallenge();
    res.json({
      token: createSignedFormToken(Date.now()),
      challengePrompt: challenge.prompt,
      challengeToken: challenge.token,
    });
  });

  app.get('/api/form-metrics', (_req: Request, res: Response) => {
    res.json(getFormMetricsSnapshot());
  });

  app.post('/api/submit', async (req: Request, res: Response) => {
    formTelemetry.totalAttempts += 1;

    if (!req.is('application/json')) {
      formTelemetry.errorCount += 1;
      res.status(415).json({
        ok: false,
        error: 'Unsupported request format.',
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    const ua = req.headers['user-agent'] || '';
    if (!ua.trim()) {
      formTelemetry.errorCount += 1;
      res.status(403).json({
        ok: false,
        error: 'Invalid browser client request.',
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    const clientIp = getClientIp(req);
    if (!isSameOriginPost(req)) {
      recordSecurityViolation(clientIp);
      formTelemetry.errorCount += 1;
      res.status(403).json({
        ok: false,
        error: 'Cross-origin form submissions are not allowed.',
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    if (
      !checkSlidingLimit(submissionRateMap, clientIp, RATE_WINDOW_MS, MAX_SUBMISSIONS_PER_WINDOW)
    ) {
      recordSecurityViolation(clientIp);
      formTelemetry.errorCount += 1;
      res.status(429).json({
        ok: false,
        error:
          'Too many submissions from this network. Please wait a few minutes or call +91 99714 00169 directly.',
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    const body = req.body as Partial<FormPayload> & {
      formToken?: string;
      challengeToken?: string;
      challengeAnswer?: string | number;
    };
    const tokenCheck = verifySignedFormToken(body?.formToken);
    if (!tokenCheck.ok) {
      formTelemetry.errorCount += 1;
      res.status(403).json({
        ok: false,
        error: tokenCheck.reason || 'Form security check failed.',
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    const challengeCheck = verifyHumanChallenge(body?.challengeToken, body?.challengeAnswer);
    if (!challengeCheck.ok) {
      formTelemetry.errorCount += 1;
      res.status(400).json({
        ok: false,
        error: challengeCheck.reason || 'Please complete the human check.',
        errors: { challenge: challengeCheck.reason || 'Please complete the human check.' },
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    const rawUtm = body?.utm && typeof body.utm === 'object' ? body.utm : {};
    const payload: FormPayload = {
      type: body.type as FormPayload['type'],
      fullName: sanitizePlainText(body.fullName, 120),
      email: sanitizePlainText(body.email, 160),
      phone: sanitizePlainText(body.phone, 24),
      institution: sanitizePlainText(body.institution, 160),
      preference: sanitizePlainText(body.preference, 120),
      experience: sanitizePlainText(body.experience, 600),
      message: sanitizePlainText(body.message, 1200),
      accessPasscode: sanitizePlainText(body.accessPasscode, 64),
      utm: {
        utm_source: sanitizePlainText(rawUtm.utm_source, 80),
        utm_medium: sanitizePlainText(rawUtm.utm_medium, 80),
        utm_campaign: sanitizePlainText(rawUtm.utm_campaign, 80),
        utm_term: sanitizePlainText(rawUtm.utm_term, 80),
        utm_content: sanitizePlainText(rawUtm.utm_content, 80),
      },
      acceptedGuidelines: Boolean(body.acceptedGuidelines),
      honeypot: typeof body.honeypot === 'string' ? body.honeypot : '',
    };

    if (!['workshop-request', 'event-collab', 'general-enquiry'].includes(payload.type)) {
      formTelemetry.errorCount += 1;
      res.status(400).json({
        ok: false,
        error: 'Unsupported submission type.',
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    const validation = validateSubmission(payload);
    if (!validation.valid) {
      if (validation.errors.bot) {
        recordSecurityViolation(clientIp);
      }
      formTelemetry.errorCount += 1;
      res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields.',
        errors: validation.errors,
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    if (
      countUrlsInText(payload.message || '') + countUrlsInText(payload.experience || '') >
      MAX_LINKS_IN_TEXT
    ) {
      recordSecurityViolation(clientIp);
      formTelemetry.errorCount += 1;
      res.status(400).json({
        ok: false,
        error: 'Too many links detected in your message. Please shorten and try again.',
        errors: { message: 'Please include at most 4 links in your submission.' },
        metrics: getFormMetricsSnapshot(),
      });
      return;
    }

    if (typeof body.formToken === 'string') {
      markFormTokenUsed(body.formToken);
    }

    formTelemetry.successCount += 1;
    const receiptId = `ALF-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    recentSubmissions.unshift({
      receiptId,
      type: payload.type,
      fullName: payload.fullName,
      email: payload.email,
      preference: payload.preference,
      utmSource: payload.utm?.utm_source,
      utmCampaign: payload.utm?.utm_campaign,
      createdAt: new Date().toISOString(),
    });
    if (recentSubmissions.length > 200) {
      recentSubmissions.length = 200;
    }

    const utmSummary = [payload.utm?.utm_source, payload.utm?.utm_medium, payload.utm?.utm_campaign]
      .filter(Boolean)
      .join(' / ');

    const mailResult = await sendInquiryEmail(receiptId, payload, utmSummary);
    const mailtoUrl = buildMailtoUrl(receiptId, payload, utmSummary);

    res.status(201).json({
      ok: true,
      receiptId,
      type: payload.type,
      utmSummary,
      recipientEmail: CONTACT_RECIPIENT_EMAIL,
      emailDelivered: mailResult.delivered,
      mailtoUrl,
      metrics: getFormMetricsSnapshot(),
      message: mailResult.delivered
        ? `Query emailed directly to ${CONTACT_RECIPIENT_EMAIL}. Our team will get back to you shortly.`
        : `Query logged with reference ${receiptId}. Tap "Send via Email App" to deliver it straight to ${CONTACT_RECIPIENT_EMAIL} until automatic mail delivery is activated.`,
    });
  });

  app.use('/assets', express.static(path.resolve(__dirname, 'public/assets')));

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      const search = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      const geoCheck = evaluateIndiaAccess({
        hostname: getRequestHostname(req),
        search,
        serverCountry: getProxyCountry(req),
      });
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        if (!geoCheck.allowed) {
          res.status(404).sendFile(indexPath);
        } else {
          res.sendFile(indexPath);
        }
      } else {
        res.status(404).send('Not Found');
      }
    });
  }

  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
    if (err.type === 'entity.too.large') {
      res.status(413).json({ ok: false, error: 'Submitted payload is too large.' });
      return;
    }
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ ok: false, error: 'Malformed request body.' });
      return;
    }
    console.error('Unhandled server error:', err.message);
    res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({
      ok: false,
      error: 'Unexpected server interruption. Please try again.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alfaaz Platform server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

