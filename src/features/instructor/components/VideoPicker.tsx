import { Image, Pressable, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { YouTubeVideo } from '@/services/youtube';
import { formatTime } from '@/utils/format';
import { useVideoSearch } from '../hooks/useVideoSearch';

type Props = { youtube: string; onChangeYoutube: (value: string) => void; error: string; onPick: (video: YouTubeVideo) => void };

export function VideoPicker({ youtube, onChangeYoutube, error, onPick }: Props) {
  const vm = useVideoSearch();

  return (
    <View className="gap-2 rounded-md border border-line bg-page p-3">
      <AppInput label="YouTube link or video id (optional)" value={youtube} onChangeText={onChangeYoutube} error={error} autoCapitalize="none" placeholder="https://youtu.be/..." />
      <AppInput label="Or search YouTube" value={vm.query} onChangeText={vm.setQuery} placeholder="react native navigation" returnKeyType="search" onSubmitEditing={vm.search} />
      <AppButton label={vm.status === 'loading' ? 'Searching…' : 'Search YouTube'} variant="outline" small disabled={vm.status === 'loading'} onPress={vm.search} />

      {vm.status === 'error' && <Text className="text-xs text-bad">{vm.error}</Text>}
      {vm.status === 'done' && vm.results.length === 0 && <Text className="text-xs text-muted">No videos found. Try other words.</Text>}

      {vm.results.map((video) => (
        <Pressable
          key={video.id}
          accessibilityRole="button"
          accessibilityLabel={`Use video ${video.title}`}
          onPress={() => onPick(video)}
          className={`flex-row items-center gap-3 rounded-md border bg-white p-2 active:opacity-70 ${video.id === youtube.trim() ? 'border-brand' : 'border-line'}`}>
          {video.thumbnailUrl !== '' && <Image source={{ uri: video.thumbnailUrl }} className="h-12 w-20 rounded bg-line" />}
          <View className="flex-1">
            <Text numberOfLines={2} className="text-xs font-semibold text-ink">{video.title}</Text>
            <Text className="text-xs text-muted">
              {video.channel} · {formatTime(video.durationSeconds)}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
