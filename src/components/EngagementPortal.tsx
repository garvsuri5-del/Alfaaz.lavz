import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Download,
  Eye,
  EyeOff,
  FileText,
  Instagram,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  BROCHURE_PDF_PATH,
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from '../data/alfaazData';
import { formatUtmSummary, type UtmAttribution } from '../utils/analytics';
import {
  EVENT_FORMATS,
  TRAINING_TRACKS,
  validateSubmission,
  type SubmissionType,
} from '../utils/validation';
import { ConfirmationModal, type SubmissionConfirmation } from './ConfirmationModal';
import { CopyButton } from './CopyButton';

interface FormMetrics {
  totalAttempts: number;
  successCount: number;
  errorCount: number;
  successRate: number;
  errorRate: number;
}

interface EngagementPortalProps {
  preselectedRequest?: {
    type: SubmissionType;
    preference: string;
    note?: string;
  } | null;
  onOpenBrochure: () => void;
  utmAttribution: UtmAttribution;
}

const SUBMISSION_TYPE_LABELS: Record<SubmissionType, string> = {
  'workshop-request': 'Workshop / Training',
  'event-collab': 'Event & Culture',
  'general-enquiry': 'General Enquiry',
};

export function EngagementPortal({
  preselectedRequest,
  onOpenBrochure,
  utmAttribution,
}: EngagementPortalProps) {
  const [activeTab, setActiveTab] = useState<SubmissionType>('workshop-request');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [institution, setInstitution] = useState('');
  const [preference, setPreference] = useState<string>(TRAINING_TRACKS[0]);
  const [experience, setExperience] = useState('');
  const [message, setMessage] = useState('');
  const [accessPasscode, setAccessPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [acceptedGuidelines, setAcceptedGuidelines] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [formToken, setFormToken] = useState('');
  const [challengePrompt, setChallengePrompt] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeAnswer, setChallengeAnswer] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    receiptId: string;
    message: string;
    recipientEmail?: string;
    emailDelivered?: boolean;
    mailtoUrl?: string;
  } | null>(null);
  const [confirmationModal, setConfirmationModal] = useState<SubmissionConfirmation | null>(null);

  const [metrics, setMetrics] = useState<FormMetrics>({
    totalAttempts: 0,
    successCount: 0,
    errorCount: 0,
    successRate: 100,
    errorRate: 0,
  });

  const utmSummary = formatUtmSummary(utmAttribution);

  const loadFormToken = async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    try {
      const res = await fetch('/api/form-token', { cache: 'no-store', signal: controller.signal });
      const data = await res.json();
      if (typeof data?.token === 'string') setFormToken(data.token);
      if (typeof data?.challengePrompt === 'string') setChallengePrompt(data.challengePrompt);
      if (typeof data?.challengeToken === 'string') setChallengeToken(data.challengeToken);
      setChallengeAnswer('');
    } catch {
      // Keep previous token if transient network interruption occurs
    } finally {
      window.clearTimeout(timer);
    }
  };

  useEffect(() => {
    void loadFormToken();

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    fetch('/api/form-metrics', { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.totalAttempts === 'number') {
          setMetrics(data as FormMetrics);
        }
      })
      .catch(() => {
        // Keep initial default metrics on transient network error
      })
      .finally(() => {
        window.clearTimeout(timer);
      });
  }, []);

  useEffect(() => {
    if (!preselectedRequest) return;
    setActiveTab(preselectedRequest.type);
    if (preselectedRequest.type === 'workshop-request') {
      const matched = TRAINING_TRACKS.find(
        (t) =>
          t.toLowerCase().includes(preselectedRequest.preference.toLowerCase().slice(0, 12)) ||
          preselectedRequest.preference.toLowerCase().includes(t.toLowerCase().slice(0, 12))
      );
      setPreference(matched || TRAINING_TRACKS[0]);
    } else if (preselectedRequest.type === 'event-collab') {
      const matched = EVENT_FORMATS.find(
        (f) => f.toLowerCase() === preselectedRequest.preference.toLowerCase()
      );
      setPreference(matched || EVENT_FORMATS[0]);
    }
    if (preselectedRequest.note) {
      setMessage(preselectedRequest.note);
    }
  }, [preselectedRequest]);

  const recordClientValidationError = () => {
    setMetrics((prev) => {
      const totalAttempts = prev.totalAttempts + 1;
      const errorCount = prev.errorCount + 1;
      const successCount = prev.successCount;
      return {
        totalAttempts,
        successCount,
        errorCount,
        successRate: Math.round((successCount / totalAttempts) * 1000) / 10,
        errorRate: Math.round((errorCount / totalAttempts) * 1000) / 10,
      };
    });
  };

  const handleTabChange = (nextTab: SubmissionType) => {
    setActiveTab(nextTab);
    setErrors({});
    setServerError(null);
    setReceipt(null);
    if (nextTab === 'workshop-request') {
      setPreference(TRAINING_TRACKS[0]);
    } else if (nextTab === 'event-collab') {
      setPreference(EVENT_FORMATS[0]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setReceipt(null);

    const payload = {
      type: activeTab,
      fullName,
      email,
      phone,
      institution,
      preference,
      experience,
      message,
      accessPasscode,
      utm: {
        utm_source: utmAttribution.utm_source,
        utm_medium: utmAttribution.utm_medium,
        utm_campaign: utmAttribution.utm_campaign,
        utm_term: utmAttribution.utm_term,
        utm_content: utmAttribution.utm_content,
      },
      acceptedGuidelines,
      honeypot,
    };

    const check = validateSubmission(payload);
    if (!check.valid) {
      setErrors(check.errors);
      recordClientValidationError();
      return;
    }

    if (!challengeAnswer.trim()) {
      setErrors({ challenge: 'Please answer the quick human check before sending.' });
      recordClientValidationError();
      return;
    }

    setErrors({});
    setSubmitting(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    try {
      let tokenToUse = formToken;
      let challengeTokenToUse = challengeToken;
      if (!tokenToUse || !challengeTokenToUse) {
        const tokenRes = await fetch('/api/form-token', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const tokenJson = await tokenRes.json();
        tokenToUse = tokenJson?.token || '';
        challengeTokenToUse = tokenJson?.challengeToken || '';
        setFormToken(tokenToUse);
        setChallengeToken(challengeTokenToUse);
        if (typeof tokenJson?.challengePrompt === 'string') {
          setChallengePrompt(tokenJson.challengePrompt);
        }
      }

      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          ...payload,
          formToken: tokenToUse,
          challengeToken: challengeTokenToUse,
          challengeAnswer: challengeAnswer.trim(),
        }),
      });
      const result = await response.json();

      if (result?.metrics) {
        setMetrics(result.metrics as FormMetrics);
      }

      if (!response.ok || !result.ok) {
        setServerError(
          result.error || 'Submission could not be processed. Please verify your entries.'
        );
        if (result.errors) {
          setErrors(result.errors);
        }
        return;
      }

      setReceipt({
        receiptId: result.receiptId,
        message: result.message,
        recipientEmail: result.recipientEmail,
        emailDelivered: result.emailDelivered,
        mailtoUrl: result.mailtoUrl,
      });

      setConfirmationModal({
        receiptId: result.receiptId,
        submissionTypeLabel: SUBMISSION_TYPE_LABELS[activeTab],
        message: result.message,
        utmSummary: result.utmSummary || utmSummary || undefined,
        recipientEmail: result.recipientEmail,
        emailDelivered: result.emailDelivered,
        mailtoUrl: result.mailtoUrl,
      });

      setFullName('');
      setEmail('');
      setPhone('');
      setInstitution('');
      setExperience('');
      setMessage('');
      setAccessPasscode('');
      setAcceptedGuidelines(false);
      void loadFormToken();
    } catch (err) {
      recordClientValidationError();
      const timedOut = err instanceof DOMException && err.name === 'AbortError';
      setServerError(
        timedOut
          ? `Request timed out on a slow connection. Please try again or email ${CONTACT_EMAIL}.`
          : `Network interruption. You can call ${CONTACT_PHONE_DISPLAY}, email ${CONTACT_EMAIL}, or message ${INSTAGRAM_HANDLE} directly.`
      );
    } finally {
      window.clearTimeout(timeoutId);
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="cv-section scroll-mt-24 border-t border-[var(--alfaaz-hairline)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Manifesto & Direct Channels */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-[3px] w-6 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />
                <p className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-text-secondary)]">
                  Alfaaz &middot; My Words Matter
                </p>
              </div>

              <h2
                id="contact-title"
                className="font-display text-3xl leading-[1.06] tracking-[0.02em] uppercase text-[var(--alfaaz-text)] sm:text-4xl lg:text-[2.65rem]"
              >
                If it matters to the youth, it belongs on{' '}
                <span className="text-[var(--alfaaz-accent)]">Alfaaz.</span>
              </h2>

              <p className="mt-4 text-base leading-relaxed text-[var(--alfaaz-text-body)]">
                Stay tuned. We&apos;re just getting started; and this journey with our empowered
                youth is going to be something worth being a part of.
              </p>

              {/* Official Brochure Card */}
              <div className="glass-panel-crimson mt-6 rounded-2xl p-5">
                <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-accent)]">
                  Official Brochure
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--alfaaz-text-secondary)]">
                  Read the complete 5-page Alfaaz vision deck covering independent media, training
                  initiatives, and live cultural programming.
                </p>
                <div className="no-print mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenBrochure}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--alfaaz-accent-strong)] px-3.5 py-2 text-xs font-bold tracking-[0.1em] uppercase text-white transition-colors hover:bg-white hover:text-black"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Preview Brochure</span>
                  </button>
                  <a
                    href={BROCHURE_PDF_PATH}
                    download="ALFAAZ_BROCHURE.pdf"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--alfaaz-hairline)] px-3.5 py-2 text-xs font-semibold text-[var(--alfaaz-text)] transition-colors hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]"
                  >
                    <Download className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Direct Contact Channels from Brochure/HTML */}
            <address className="glass-panel not-italic rounded-2xl p-5">
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-accent)]">
                Get in Touch
              </p>

              <div className="mt-3 divide-y divide-[var(--alfaaz-hairline)]">
                <div className="flex items-center justify-between gap-2 py-3.5">
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className="group flex min-w-0 items-center gap-3 text-[var(--alfaaz-text)] hover:text-[var(--alfaaz-accent)]"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--alfaaz-accent-border)] bg-[var(--alfaaz-accent-strong)]/15 text-[var(--alfaaz-accent)]">
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-text-muted)]">
                        Instagram
                      </span>
                      <span className="flex items-center gap-1.5 font-display text-lg tracking-tight">
                        {INSTAGRAM_HANDLE}
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                  <CopyButton value={INSTAGRAM_HANDLE} label="Copy" />
                </div>

                <div className="flex items-center justify-between gap-2 py-3.5">
                  <a
                    href={CONTACT_PHONE_HREF}
                    className="group flex min-w-0 items-center gap-3 text-[var(--alfaaz-text)] hover:text-[var(--alfaaz-accent)]"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--alfaaz-accent-border)] bg-[var(--alfaaz-accent-strong)]/15 text-[var(--alfaaz-accent)]">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-text-muted)]">
                        Call Alfaaz
                      </span>
                      <span className="font-mono text-base font-bold tabular-nums">
                        {CONTACT_PHONE_DISPLAY}
                      </span>
                    </div>
                  </a>
                  <CopyButton value={CONTACT_PHONE_DISPLAY} label="Copy" />
                </div>

                <div className="flex items-center justify-between gap-2 py-3.5">
                  <a
                    href={CONTACT_EMAIL_HREF}
                    className="group flex min-w-0 items-center gap-3 text-[var(--alfaaz-text)] hover:text-[var(--alfaaz-accent)]"
                  >
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--alfaaz-accent-border)] bg-[var(--alfaaz-accent-strong)]/15 text-[var(--alfaaz-accent)]">
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-text-muted)]">
                        Queries Inbox
                      </span>
                      <span className="block truncate font-mono text-sm font-bold">
                        {CONTACT_EMAIL}
                      </span>
                    </div>
                  </a>
                  <CopyButton value={CONTACT_EMAIL} label="Copy" />
                </div>
              </div>
            </address>
          </div>

          {/* Right Interactive Glass Enquiry & Collaboration Desk */}
          <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div
              role="tablist"
              aria-label="Alfaaz Platform enquiry types"
              className="no-print grid grid-cols-1 gap-2 rounded-2xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-sub)] p-1.5 sm:grid-cols-3"
            >
              {[
                { id: 'workshop-request' as const, label: 'Workshops & MUN' },
                { id: 'event-collab' as const, label: 'Event & Culture' },
                { id: 'general-enquiry' as const, label: 'General Enquiry' },
              ].map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => handleTabChange(tab.id)}
                    className={`rounded-xl px-3 py-2.5 text-xs font-bold tracking-[0.08em] uppercase whitespace-nowrap transition-colors ${
                      selected
                        ? 'bg-[var(--alfaaz-accent-strong)] text-white shadow'
                        : 'text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Live Form Success & Error Rate + UTM Strip */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--alfaaz-hairline)] pb-3 text-xs text-[var(--alfaaz-text-muted)]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums">
                <span>
                  Success Rate:{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {metrics.successRate}%
                  </strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Error Rate:{' '}
                  <strong className="text-rose-600 dark:text-rose-400">
                    {metrics.errorRate}%
                  </strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>Attempts: {metrics.totalAttempts}</span>
              </div>
              {utmSummary && (
                <span className="font-mono text-[11px] text-[var(--alfaaz-accent)]">
                  UTM: {utmSummary}
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {/* Honeypot anti-bot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website_field">Leave blank</label>
                <input
                  id="website_field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="alfaaz-fullname"
                    className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="alfaaz-fullname"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="alfaaz-email"
                    className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="alfaaz-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="alfaaz-phone"
                    className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                  >
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="alfaaz-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99XXXXXXXX"
                    className="glass-input w-full rounded-xl px-4 py-2.5 font-mono text-sm tabular-nums"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="alfaaz-institution"
                    className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                  >
                    School / College / Society{' '}
                    {activeTab === 'workshop-request' ? '*' : '(Optional)'}
                  </label>
                  <input
                    id="alfaaz-institution"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Campus or organization"
                    className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                  {errors.institution && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.institution}
                    </p>
                  )}
                </div>
              </div>

              {activeTab === 'workshop-request' && (
                <div>
                  <label
                    htmlFor="alfaaz-track"
                    className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                  >
                    Training / Workshop Focus *
                  </label>
                  <select
                    id="alfaaz-track"
                    value={preference}
                    onChange={(e) => setPreference(e.target.value)}
                    className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                  >
                    {TRAINING_TRACKS.map((opt) => (
                      <option
                        key={opt}
                        value={opt}
                        className="bg-[#F7F5F2] text-[#111111] dark:bg-[#111111] dark:text-white"
                      >
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors.preference && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      {errors.preference}
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'event-collab' && (
                <>
                  <div>
                    <label
                      htmlFor="alfaaz-event-format"
                      className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                    >
                      Cultural / Event Format *
                    </label>
                    <select
                      id="alfaaz-event-format"
                      value={preference}
                      onChange={(e) => setPreference(e.target.value)}
                      className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    >
                      {EVENT_FORMATS.map((fmt) => (
                        <option
                          key={fmt}
                          value={fmt}
                          className="bg-[#F7F5F2] text-[#111111] dark:bg-[#111111] dark:text-white"
                        >
                          {fmt}
                        </option>
                      ))}
                    </select>
                    {errors.preference && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {errors.preference}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="alfaaz-experience"
                      className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                    >
                      Event Idea, City or Performance Link (Optional)
                    </label>
                    <textarea
                      id="alfaaz-experience"
                      rows={3}
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder="Share your venue, audience size, or creative pitch..."
                      className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                </>
              )}

              {/* Unified Your Message field displayed across EVERY enquiry tab */}
              <div>
                <label
                  htmlFor="alfaaz-message"
                  className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                >
                  {activeTab === 'general-enquiry'
                    ? 'Your Message or Pitch *'
                    : activeTab === 'workshop-request'
                    ? 'Your Message (Optional)'
                    : 'Your Message (Optional)'}
                </label>
                <textarea
                  id="alfaaz-message"
                  rows={activeTab === 'general-enquiry' ? 4 : 3}
                  required={activeTab === 'general-enquiry'}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.message;
                        return next;
                      });
                    }
                  }}
                  placeholder={
                    activeTab === 'workshop-request'
                      ? 'Share your preferred dates, expected student count, topics, or questions about workshops & public speaking...'
                      : activeTab === 'event-collab'
                      ? 'Tell us about your audience, stage vision, or how you would like to collaborate with Alfaaz...'
                      : 'Write to us about stories, satire pitches, delegations, workshops, or collaborations...'
                  }
                  className="glass-input w-full rounded-xl px-4 py-2.5 text-sm"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Optional Invite / Partner Passcode with Visibility Toggle */}
              <div>
                <label
                  htmlFor="alfaaz-passcode"
                  className="mb-1.5 block text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]"
                >
                  Campus / Partner Invite Code (Optional)
                </label>
                <div className="relative">
                  <input
                    id="alfaaz-passcode"
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="off"
                    value={accessPasscode}
                    onChange={(e) => setAccessPasscode(e.target.value)}
                    placeholder="Enter invite code if provided"
                    className="glass-input w-full rounded-xl py-2.5 pr-11 pl-4 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    aria-pressed={showPasscode}
                    className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--alfaaz-text-muted)] transition-colors hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-accent)] focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
                  >
                    {showPasscode ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Consent Checkbox */}
              <div className="rounded-2xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-sub)] p-4">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    id="alfaaz-consent-tick"
                    aria-checked={acceptedGuidelines}
                    aria-label="Consent to Alfaaz Platform outreach"
                    onClick={() => {
                      setAcceptedGuidelines((prev) => !prev);
                      if (errors.acceptedGuidelines) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.acceptedGuidelines;
                          return next;
                        });
                      }
                    }}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-all focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] ${
                      acceptedGuidelines
                        ? 'border-[var(--alfaaz-accent)] bg-[var(--alfaaz-accent-strong)] text-white'
                        : 'border-[var(--alfaaz-accent-border-strong)] bg-transparent text-transparent hover:border-[var(--alfaaz-accent)]'
                    }`}
                  >
                    <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                  </button>
                  <label
                    htmlFor="alfaaz-consent-tick"
                    className="cursor-pointer text-xs leading-relaxed text-[var(--alfaaz-text-body)]"
                  >
                    I consent to Alfaaz Platform contacting me via phone, WhatsApp, or email
                    regarding workshops, delegations, or cultural events.
                  </label>
                </div>
                {errors.acceptedGuidelines && (
                  <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                    {errors.acceptedGuidelines}
                  </p>
                )}
              </div>

              {/* Lightweight Human Verification Challenge (Bot Mitigation) */}
              <div className="rounded-2xl border border-[var(--alfaaz-accent-border)] bg-[var(--alfaaz-surface-sub)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)]">
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <label htmlFor="alfaaz-human-check">
                      Quick Human Check: {challengePrompt ? `${challengePrompt} = ?` : 'Loading...'}
                    </label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      id="alfaaz-human-check"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      required
                      value={challengeAnswer}
                      onChange={(e) => {
                        setChallengeAnswer(e.target.value);
                        if (errors.challenge) {
                          setErrors((prev) => {
                            const next = { ...prev };
                            delete next.challenge;
                            return next;
                          });
                        }
                      }}
                      placeholder="Answer"
                      className="glass-input w-24 rounded-xl px-3 py-1.5 text-center font-mono text-sm tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => void loadFormToken()}
                      aria-label="Refresh human verification question"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--alfaaz-hairline)] text-[var(--alfaaz-text-muted)] transition-colors hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                {errors.challenge && (
                  <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                    {errors.challenge}
                  </p>
                )}
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  {serverError}
                </div>
              )}

              {receipt && (
                <div
                  role="status"
                  className="rounded-2xl border border-[var(--alfaaz-accent-border-strong)] bg-[var(--alfaaz-accent-strong)]/12 p-4 text-xs text-[var(--alfaaz-text)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[var(--alfaaz-accent)]">
                      Confirmed &middot; Reference {receipt.receiptId}
                    </p>
                    <CopyButton value={receipt.receiptId} label="Copy ID" />
                  </div>
                  <p className="mt-1 leading-relaxed">{receipt.message}</p>
                  {!receipt.emailDelivered && receipt.mailtoUrl && (
                    <a
                      href={receipt.mailtoUrl}
                      className="no-print mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[var(--alfaaz-accent-strong)] px-3.5 py-2 text-[11px] font-bold tracking-[0.1em] uppercase text-white transition-colors hover:bg-white hover:text-black"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send via Email App</span>
                    </a>
                  )}
                </div>
              )}

              <div className="no-print flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--alfaaz-accent-strong)] px-6 py-3 text-xs font-bold tracking-[0.14em] uppercase text-white transition-all hover:bg-white hover:text-black disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{submitting ? 'Sending...' : 'Send to Alfaaz'}</span>
                </button>

                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="text-xs font-bold tracking-wider uppercase text-[var(--alfaaz-accent)] hover:underline"
                >
                  DM {INSTAGRAM_HANDLE} &rarr;
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>

      <ConfirmationModal
        confirmation={confirmationModal}
        onClose={() => setConfirmationModal(null)}
      />
    </section>
  );
}
