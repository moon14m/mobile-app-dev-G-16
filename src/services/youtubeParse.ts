const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const ID_GROUP = '([A-Za-z0-9_-]{11})';
const END_OF_ID = '(?=[/?#&]|$)';
const OPTIONAL_HOST = '(?:https?:\\/\\/)?(?:(?:www|m)\\.)?';

const URL_PATTERNS: RegExp[] = [
  new RegExp(`^${OPTIONAL_HOST}youtube\\.com\\/watch\\?(?:[^#]*&)?v=${ID_GROUP}${END_OF_ID}`, 'i'),
  new RegExp(`^${OPTIONAL_HOST}youtube\\.com\\/(?:embed|shorts|live)\\/${ID_GROUP}${END_OF_ID}`, 'i'),
  new RegExp(`^(?:https?:\\/\\/)?youtu\\.be\\/${ID_GROUP}${END_OF_ID}`, 'i'),
];

export function isVideoId(text: string): boolean {
  return VIDEO_ID.test(text);
}

export function extractVideoId(input: string): string | null {
  const text = input.trim();
  if (isVideoId(text)) return text;

  for (const pattern of URL_PATTERNS) {
    const match = pattern.exec(text);
    if (match) return match[1];
  }
  return null;
}

const ISO_DURATION = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/;

export function parseIsoDuration(iso: string): number {
  if (typeof iso !== 'string') return 0;

  const match = ISO_DURATION.exec(iso.trim().toUpperCase());
  if (!match) return 0;

  const [, weeks, days, hours, minutes, seconds] = match;
  const total =
    toNumber(weeks) * 604800 +
    toNumber(days) * 86400 +
    toNumber(hours) * 3600 +
    toNumber(minutes) * 60 +
    toNumber(seconds);

  return Number.isFinite(total) ? Math.floor(total) : 0;
}

function toNumber(part: string | undefined): number {
  return part === undefined ? 0 : Number(part);
}
