import { buildEnrollLink, parseEnrollCode } from '@/utils/enrollLink';
import { extractVideoId, parseIsoDuration } from '@/services/youtubeParse';

describe('parseEnrollCode (QR code of a course)', () => {
  test('reads the full FormaLearn link', () => {
    expect(parseEnrollCode('formalearn://enroll/ICS314')).toEqual({ ok: true, code: 'ICS314' });
  });

  test('accepts a bare code in any case, with spaces around it', () => {
    expect(parseEnrollCode('  ics314 ')).toEqual({ ok: true, code: 'ICS314' });
  });

  test('buildEnrollLink and parseEnrollCode are inverse of each other', () => {
    expect(parseEnrollCode(buildEnrollLink('ics220'))).toEqual({ ok: true, code: 'ICS220' });
  });

  test('an empty QR code is an error', () => {
    expect(parseEnrollCode('   ')).toEqual({ ok: false, error: 'This QR code is empty.' });
  });

  test('a QR code of another app (a website) is rejected', () => {
    const result = parseEnrollCode('https://example.com/menu');
    expect(result.ok).toBe(false);
  });

  test('codes with the wrong shape are rejected', () => {
    expect(parseEnrollCode('IC314').ok).toBe(false);
    expect(parseEnrollCode('ICS3144').ok).toBe(false);
    expect(parseEnrollCode('formalearn://enroll/').ok).toBe(false);
  });
});

describe('parseIsoDuration (YouTube video length)', () => {
  test('hours, minutes and seconds', () => {
    expect(parseIsoDuration('PT1H2M3S')).toBe(3723);
    expect(parseIsoDuration('PT10M')).toBe(600);
    expect(parseIsoDuration('PT45S')).toBe(45);
  });

  test('zero-length and day forms', () => {
    expect(parseIsoDuration('PT0S')).toBe(0);
    expect(parseIsoDuration('P0D')).toBe(0);
    expect(parseIsoDuration('P1DT2H')).toBe(93600);
  });

  test('text that cannot be parsed gives 0, never NaN or an error', () => {
    expect(parseIsoDuration('')).toBe(0);
    expect(parseIsoDuration('garbage')).toBe(0);
    expect(parseIsoDuration('1H2M')).toBe(0);
    expect(parseIsoDuration('PT1H2M3')).toBe(0);
    expect(parseIsoDuration('-PT5S')).toBe(0);
  });
});

describe('extractVideoId (what an instructor pastes)', () => {
  test('a bare 11-character id, including - and _', () => {
    expect(extractVideoId('abcDEF_-123')).toBe('abcDEF_-123');
  });

  test('watch, short, embed and shorts links', () => {
    expect(extractVideoId('https://www.youtube.com/watch?v=abcDEF12345&t=30')).toBe('abcDEF12345');
    expect(extractVideoId('https://youtu.be/abcDEF12345?t=30')).toBe('abcDEF12345');
    expect(extractVideoId('https://www.youtube.com/embed/abcDEF12345')).toBe('abcDEF12345');
    expect(extractVideoId('https://m.youtube.com/shorts/abcDEF12345')).toBe('abcDEF12345');
  });

  test('look-alike hosts and malformed ids give null', () => {
    expect(extractVideoId('https://youtube.com.evil.com/watch?v=abcDEF12345')).toBeNull();
    expect(extractVideoId('abcDEF1234')).toBeNull();
    expect(extractVideoId('abcDEF123456')).toBeNull();
    expect(extractVideoId('https://www.youtube.com/playlist?list=PL123')).toBeNull();
    expect(extractVideoId('')).toBeNull();
  });
});
