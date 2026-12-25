export type SubmissionType = 'workshop-request' | 'event-collab' | 'general-enquiry';

export const TRAINING_TRACKS = [
  'MUN Training · Youth Parliament · Debates',
  'Workshops in Schools & Colleges',
  'Public Speaking Training',
  'Delegation Representation & Opportunities',
] as const;

export const EVENT_FORMATS = [
  'Stand-ups',
  'Qawwali',
  'Cyphers',
  'Slam Poetry',
  'Intellectual Debates',
  'Campus Cultural Showcase',
] as const;

export interface UtmPayload {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

export interface FormPayload {
  type: SubmissionType;
  fullName: string;
  email: string;
  phone: string;
  institution?: string;
  preference?: string;
  experience?: string;
  message?: string;
  accessPasscode?: string;
  utm?: UtmPayload;
  acceptedGuidelines: boolean;
  honeypot?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d\s()-]{8,18}$/;

export function sanitizePlainText(input: unknown, maxLength = 800): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function validateSubmission(payload: FormPayload): ValidationResult {
  const errors: Record<string, string> = {};

  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    errors.bot = 'Automated submission rejected.';
    return { valid: false, errors };
  }

  const name = sanitizePlainText(payload.fullName, 120);
  if (name.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const email = sanitizePlainText(payload.email, 160);
  if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const phone = sanitizePlainText(payload.phone, 24);
  const digits = phone.replace(/\D/g, '');
  if (!PHONE_RE.test(phone) || digits.length < 10 || digits.length > 15) {
    errors.phone = 'Please enter a valid 10–15 digit phone number.';
  }

  if (payload.type === 'workshop-request') {
    const pref = sanitizePlainText(payload.preference, 120);
    if (!TRAINING_TRACKS.includes(pref as (typeof TRAINING_TRACKS)[number])) {
      errors.preference = 'Please select a training or workshop track.';
    }
    const institution = sanitizePlainText(payload.institution, 160);
    if (institution.length < 2) {
      errors.institution = 'Please enter your school, college, or organization name.';
    }
  }

  if (payload.type === 'event-collab') {
    const pref = sanitizePlainText(payload.preference, 120);
    if (!EVENT_FORMATS.includes(pref as (typeof EVENT_FORMATS)[number])) {
      errors.preference = 'Please select an event or cultural format.';
    }
  }

  if (payload.type === 'general-enquiry') {
    const msg = sanitizePlainText(payload.message, 1200);
    if (msg.length < 10) {
      errors.message = 'Please enter your enquiry or idea (at least 10 characters).';
    }
  }

  if (!payload.acceptedGuidelines) {
    errors.acceptedGuidelines =
      'Please tick the box confirming you consent to Alfaaz Platform contacting you about this submission.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
