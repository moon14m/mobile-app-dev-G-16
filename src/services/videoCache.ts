import { readData, writeData } from './storage';
import { getVideo, YouTubeVideo, youtubeErrorMessage } from './youtube';

type Saved = Record<string, YouTubeVideo & { savedAt: string }>;

export type VideoLoad = { video: YouTubeVideo; fromCache: boolean; warning: string };

async function readSaved(): Promise<Saved> {
  try {
    return await readData<Saved>('videos', {});
  } catch {
    return {};
  }
}

export async function loadVideo(videoId: string): Promise<VideoLoad> {
  const saved = await readSaved();
  try {
    const video = await getVideo(videoId);
    await writeData('videos', { ...saved, [videoId]: { ...video, savedAt: new Date().toISOString() } }).catch(() => {});
    return { video, fromCache: false, warning: '' };
  } catch (error) {
    const copy = saved[videoId];
    if (!copy) throw error;
    return { video: copy, fromCache: true, warning: `${youtubeErrorMessage(error)} Showing the saved copy.` };
  }
}
