import { isCourseCode } from './validation';

const PREFIX = 'formalearn://enroll/';

export type EnrollCodeResult = { ok: true; code: string } | { ok: false; error: string };

export const buildEnrollLink = (courseCode: string) => `${PREFIX}${courseCode.trim().toUpperCase()}`;

export function parseEnrollCode(scanned: string): EnrollCodeResult {
  const text = scanned.trim();
  if (!text) return { ok: false, error: 'This QR code is empty.' };

  const withoutPrefix = text.toLowerCase().startsWith(PREFIX) ? text.slice(PREFIX.length) : text;
  const code = withoutPrefix.trim().toUpperCase();
  if (!isCourseCode(code)) return { ok: false, error: 'This is not a FormaLearn course code. Ask your instructor for the course QR.' };
  return { ok: true, code };
}
