import test from 'node:test';
import assert from 'node:assert/strict';
import { CULTURAL_FORMATS, IDENTITY_PILLARS, WORK_INITIATIVES } from '../data/alfaazData.ts';
import { evaluateIndiaAccess } from './security.ts';
import {
  EVENT_FORMATS,
  TRAINING_TRACKS,
  sanitizePlainText,
  validateSubmission,
} from './validation.ts';

test('Alfaaz submission tracks and cultural formats match brochure structure', () => {
  assert.equal(TRAINING_TRACKS.length, 4);
  assert.ok(EVENT_FORMATS.includes('Stand-ups'));
  assert.ok(EVENT_FORMATS.includes('Qawwali'));
  assert.ok(EVENT_FORMATS.includes('Cyphers'));
  assert.ok(EVENT_FORMATS.includes('Slam Poetry'));
  assert.ok(EVENT_FORMATS.includes('Intellectual Debates'));
});

test('Alfaaz core identity pillars, work initiatives, and cultural formats remain intact', () => {
  assert.equal(IDENTITY_PILLARS.length, 4);
  assert.equal(WORK_INITIATIVES.length, 4);
  assert.equal(CULTURAL_FORMATS.length, 6);
  assert.ok(IDENTITY_PILLARS.some((p) => p.label === 'Media'));
  assert.ok(IDENTITY_PILLARS.some((p) => p.label === 'Creative Culture'));
});

test('validation requires consent checkbox and valid contact fields with optional message on workshop & event tabs', () => {
  const unconsented = validateSubmission({
    type: 'workshop-request',
    fullName: 'Aarav Mehta',
    email: 'aarav@example.com',
    phone: '+91 9876543210',
    institution: 'Delhi Public School',
    preference: TRAINING_TRACKS[0],
    message: 'Interested in a public speaking workshop.',
    acceptedGuidelines: false,
  });
  assert.equal(unconsented.valid, false);
  assert.ok(unconsented.errors.acceptedGuidelines);

  const validWorkshop = validateSubmission({
    type: 'workshop-request',
    fullName: 'Aarav Mehta',
    email: 'aarav@example.com',
    phone: '+91 9876543210',
    institution: 'Delhi Public School',
    preference: TRAINING_TRACKS[1],
    message: 'Looking for a weekend debate & media literacy session.',
    acceptedGuidelines: true,
  });
  assert.equal(validWorkshop.valid, true);

  const validEvent = validateSubmission({
    type: 'event-collab',
    fullName: 'Riya Sharma',
    email: 'riya@example.com',
    phone: '+91 9876543210',
    preference: 'Qawwali',
    message: 'Would love to host a campus mehfil next month.',
    acceptedGuidelines: true,
  });
  assert.equal(validEvent.valid, true);
});

test('validation blocks honeypot bot submissions and sanitizes script tags', () => {
  const botAttempt = validateSubmission({
    type: 'event-collab',
    fullName: 'Bot',
    email: 'bot@spam.net',
    phone: '9999999999',
    preference: 'Stand-ups',
    acceptedGuidelines: true,
    honeypot: 'http://spam.example',
  });
  assert.equal(botAttempt.valid, false);
  assert.ok(botAttempt.errors.bot);

  assert.equal(sanitizePlainText('<script>alert(1)</script>Hello'), 'scriptalert(1)/scriptHello');
});

test('India regional access evaluator handles overrides, preview hosts, and prod geo headers', () => {
  assert.equal(
    evaluateIndiaAccess({ hostname: 'localhost', search: '?region=outside' }).allowed,
    false
  );
  assert.equal(
    evaluateIndiaAccess({
      hostname: 'alfaazplatform.in',
      serverCountry: 'US',
      search: '?region=in',
    }).allowed,
    true
  );
  assert.equal(
    evaluateIndiaAccess({
      hostname: 'ais-dev-demo.run.app',
      serverCountry: 'US',
    }).allowed,
    true
  );
  assert.equal(
    evaluateIndiaAccess({
      hostname: 'alfaazplatform.in',
      serverCountry: 'US',
    }).allowed,
    false
  );
  assert.equal(
    evaluateIndiaAccess({
      hostname: 'alfaazplatform.in',
      serverCountry: 'IN',
    }).allowed,
    true
  );
  assert.equal(
    evaluateIndiaAccess({
      hostname: 'alfaazplatform.in',
      clientTimeZone: 'America/New_York',
    }).allowed,
    false
  );
  assert.equal(
    evaluateIndiaAccess({
      hostname: 'alfaazplatform.in',
      clientTimeZone: 'Asia/Kolkata',
    }).allowed,
    true
  );
});
