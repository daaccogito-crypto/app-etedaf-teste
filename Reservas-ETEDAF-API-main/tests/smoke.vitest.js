import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { compareVersions, getAndroidAppPolicy } = require('../config/appConfig');
const { hasTimeConflict, normalizeReservationTimes } = require('../utils/reservationUtils');
const { escapeHtml } = require('../services/emailService');

describe('Backend smoke tests', () => {
  it('normalizes reservation time strings and detects conflicts', () => {
    const times = normalizeReservationTimes('08:00, 09:00');
    expect(times).toEqual(['08:00', '09:00']);
    expect(hasTimeConflict('08:00, 10:00', ['09:00', '10:00'])).toBe(true);
    expect(hasTimeConflict('08:00', ['10:00'])).toBe(false);
  });

  it('compares Android versions and computes update policy', () => {
    expect(compareVersions('2.1', '2.2')).toBe(-1);
    expect(compareVersions('2.2', '2.2')).toBe(0);
    const policy = getAndroidAppPolicy('1.0');
    expect(policy.platform).toBe('android');
    expect(policy.updateRequired).toBe(true);
  });

  it('escapes HTML special characters before email interpolation', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
    expect(escapeHtml("D'Angelo & Co.")).toBe('D&#39;Angelo &amp; Co.');
  });
});
