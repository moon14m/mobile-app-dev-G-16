import { isVideoId, parseIsoDuration } from './youtubeParse';

export type YouTubeVideo = {
  id: string;
  title: string;
  channel: string;
  thumbnailUrl: string;
  durationSeconds: number;
};

export type YouTubeErrorCode =
  | 'NO_KEY'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'QUOTA'
  | 'BAD_KEY'
  | 'NOT_FOUND'
  | 'BAD_RESPONSE';

export class YouTubeError extends Error {
  readonly code: YouTubeErrorCode;

  constructor(code: YouTubeErrorCode) {
    super(code);
    this.name = 'YouTubeError';
    this.code = code;
  }
}

const BASE_URL = 'https://www.googleapis.com/youtube/v3';
const TIMEOUT_MS = 10_000;
const MAX_RESULTS_LIMIT = 50;

export async function getVideo(videoId: string): Promise<YouTubeVideo> {
  if (!isVideoId(videoId)) throw new YouTubeError('NOT_FOUND');
  const body = await requestJson('videos', {
    part: 'snippet,contentDetails',
    id: videoId,
  });
  const items = readItems(body);
  if (items.length === 0) throw new YouTubeError('NOT_FOUND');

  const [video] = parseVideos(items);
  if (!video) throw new YouTubeError('BAD_RESPONSE');
  return video;
}

export async function searchVideos(query: string, maxResults = 8): Promise<YouTubeVideo[]> {
  const limit = Math.min(Math.max(Math.floor(maxResults), 1), MAX_RESULTS_LIMIT);

  const searchBody = await requestJson('search', {
    part: 'id',
    q: query,
    type: 'video',
    videoEmbeddable: 'true',
    safeSearch: 'moderate',
    maxResults: String(limit),
  });
  const ids = readItems(searchBody)
    .map(searchResultId)
    .filter((id): id is string => id !== null);
  if (ids.length === 0) return [];

  const videosBody = await requestJson('videos', {
    part: 'snippet,contentDetails',
    id: ids.join(','),
  });

  const byId = new Map(parseVideos(readItems(videosBody)).map((video) => [video.id, video]));
  return ids
    .map((id) => byId.get(id))
    .filter((video): video is YouTubeVideo => video !== undefined);
}

export function youtubeErrorMessage(error: unknown): string {
  if (error instanceof YouTubeError) {
    switch (error.code) {
      case 'NO_KEY':
        return 'The YouTube API key is missing. Add EXPO_PUBLIC_YOUTUBE_API_KEY to your .env file and restart Expo.';
      case 'NETWORK':
        return 'Could not reach YouTube. Check your internet connection and try again.';
      case 'TIMEOUT':
        return 'YouTube took too long to respond. Please try again.';
      case 'QUOTA':
        return 'The daily YouTube request limit has been reached. Please try again tomorrow.';
      case 'BAD_KEY':
        return 'The YouTube API key was rejected. Check the key and that YouTube Data API v3 is enabled for it.';
      case 'NOT_FOUND':
        return 'This video could not be found on YouTube.';
      case 'BAD_RESPONSE':
        return 'YouTube sent an unexpected response. Please try again later.';
    }
  }
  return 'Something went wrong while loading YouTube videos. Please try again.';
}

function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY?.trim();
  if (!key) throw new YouTubeError('NO_KEY');
  return key;
}

async function requestJson(endpoint: string, params: Record<string, string>): Promise<unknown> {
  const query = new URLSearchParams({ ...params, key: getApiKey() });
  const { status, text } = await send(`${BASE_URL}/${endpoint}?${query.toString()}`);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    body = undefined;
  }

  if (status < 200 || status > 299) throw apiError(status, body);
  if (body === undefined) throw new YouTubeError('BAD_RESPONSE');
  return body;
}

async function send(url: string): Promise<{ status: number; text: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return { status: response.status, text: await response.text() };
  } catch {
    throw new YouTubeError(controller.signal.aborted ? 'TIMEOUT' : 'NETWORK');
  } finally {
    clearTimeout(timer);
  }
}

function apiError(status: number, body: unknown): YouTubeError {
  const reason = errorReason(body);
  if (status === 400 && reason === 'keyInvalid') return new YouTubeError('BAD_KEY');
  if (status === 403 && (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded')) {
    return new YouTubeError('QUOTA');
  }
  if (status === 403) return new YouTubeError('BAD_KEY');
  return new YouTubeError('BAD_RESPONSE');
}

function errorReason(body: unknown): string | undefined {
  const error = isRecord(body) ? body.error : undefined;
  const errors = isRecord(error) ? error.errors : undefined;
  const first: unknown = Array.isArray(errors) ? errors[0] : undefined;
  const reason = isRecord(first) ? first.reason : undefined;
  return typeof reason === 'string' ? reason : undefined;
}

function readItems(body: unknown): unknown[] {
  const items = isRecord(body) ? body.items : undefined;
  if (!Array.isArray(items)) throw new YouTubeError('BAD_RESPONSE');
  return items;
}

function parseVideos(items: unknown[]): YouTubeVideo[] {
  return items
    .map(toVideo)
    .filter((video): video is YouTubeVideo => video !== null);
}

function toVideo(item: unknown): YouTubeVideo | null {
  if (!isRecord(item)) return null;

  const id = item.id;
  const snippet = item.snippet;
  const details = item.contentDetails;
  if (typeof id !== 'string' || !isVideoId(id)) return null;
  if (!isRecord(snippet) || !isRecord(details)) return null;

  const title = snippet.title;
  const channel = snippet.channelTitle;
  const duration = details.duration;
  if (typeof title !== 'string' || typeof channel !== 'string' || typeof duration !== 'string') {
    return null;
  }

  return {
    id,
    title: decodeHtmlEntities(title),
    channel: decodeHtmlEntities(channel),
    thumbnailUrl: pickThumbnail(snippet.thumbnails),
    durationSeconds: parseIsoDuration(duration),
  };
}

function searchResultId(item: unknown): string | null {
  const id = isRecord(item) ? item.id : undefined;
  const videoId = isRecord(id) ? id.videoId : undefined;
  return typeof videoId === 'string' && isVideoId(videoId) ? videoId : null;
}

function pickThumbnail(thumbnails: unknown): string {
  if (!isRecord(thumbnails)) return '';
  for (const size of ['medium', 'default']) {
    const entry = thumbnails[size];
    if (isRecord(entry) && typeof entry.url === 'string') return entry.url;
  }
  return '';
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

function decodeHtmlEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match: string, body: string) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const code = parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? match;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
