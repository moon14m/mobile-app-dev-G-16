import { useState } from 'react';
import { searchVideos, YouTubeVideo, youtubeErrorMessage } from '@/services/youtube';

export type SearchStatus = 'idle' | 'loading' | 'done' | 'error';

export function useVideoSearch() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<SearchStatus>('idle');
  const [results, setResults] = useState<YouTubeVideo[]>([]);
  const [error, setError] = useState('');

  async function search() {
    if (query.trim().length < 2) {
      setStatus('error');
      setError('Type at least 2 characters to search.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      setResults(await searchVideos(query.trim()));
      setStatus('done');
    } catch (e) {
      setResults([]);
      setError(youtubeErrorMessage(e));
      setStatus('error');
    }
  }

  return { query, setQuery, status, results, error, search };
}
