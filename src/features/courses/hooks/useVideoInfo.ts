import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { YouTubeVideo, youtubeErrorMessage } from '@/services/youtube';
import { loadVideo } from '@/services/videoCache';

export type VideoInfoState =
  | { status: 'none' }
  | { status: 'loading' }
  | { status: 'ready'; video: YouTubeVideo; fromCache: boolean; warning: string }
  | { status: 'error'; message: string };

export function useVideoInfo(youtubeId: string | undefined) {
  const [state, setState] = useState<VideoInfoState>({ status: youtubeId ? 'loading' : 'none' });
  const [attempt, setAttempt] = useState(0);
  const [openError, setOpenError] = useState('');

  useEffect(() => {
    if (!youtubeId) {
      setState({ status: 'none' });
      return;
    }
    let cancelled = false;
    setState({ status: 'loading' });
    loadVideo(youtubeId)
      .then((r) => !cancelled && setState({ status: 'ready', video: r.video, fromCache: r.fromCache, warning: r.warning }))
      .catch((e) => !cancelled && setState({ status: 'error', message: youtubeErrorMessage(e) }));
    return () => {
      cancelled = true;
    };
  }, [youtubeId, attempt]);

  async function openOnYouTube(fromSeconds = 0) {
    if (!youtubeId) return;
    setOpenError('');
    const start = fromSeconds > 0 ? `&t=${Math.floor(fromSeconds)}s` : '';
    try {
      await Linking.openURL(`https://www.youtube.com/watch?v=${youtubeId}${start}`);
    } catch {
      setOpenError('Could not open YouTube on this device.');
    }
  }

  return { state, retry: () => setAttempt((n) => n + 1), openOnYouTube, openError };
}
