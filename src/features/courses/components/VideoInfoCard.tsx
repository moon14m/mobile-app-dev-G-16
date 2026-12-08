import { ActivityIndicator, Image, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { Card } from '@/components/ui/Card';
import { colors } from '@/theme/tokens';
import { formatTime } from '@/utils/format';
import { VideoInfoState } from '../hooks/useVideoInfo';

type Props = { state: VideoInfoState; onRetry: () => void; onOpen: () => void; openError: string; canLink: boolean };

export function VideoInfoCard({ state, onRetry, onOpen, openError, canLink }: Props) {
  if (state.status === 'none') {
    return (
      <Card>
        <Text className="text-sm text-muted">{canLink ? 'No YouTube video is linked to this lecture yet. Add one in Manage > Lectures.' : 'The instructor has not linked a YouTube video yet.'}</Text>
      </Card>
    );
  }
  if (state.status === 'loading') {
    return (
      <Card>
        <View className="flex-row items-center gap-3">
          <ActivityIndicator color={colors.brand} />
          <Text className="text-sm text-muted">Loading the video from YouTube…</Text>
        </View>
      </Card>
    );
  }
  if (state.status === 'error') {
    return (
      <Card>
        <Text className="text-sm text-bad">{state.message}</Text>
        <AppButton label="Try again" variant="outline" small onPress={onRetry} />
      </Card>
    );
  }

  const { video } = state;
  return (
    <Card>
      <View className="flex-row items-center gap-3">
        {video.thumbnailUrl !== '' && <Image source={{ uri: video.thumbnailUrl }} accessibilityLabel="Video thumbnail" className="h-16 w-28 rounded bg-line" />}
        <View className="flex-1 gap-0.5">
          <Text numberOfLines={3} className="text-sm font-semibold text-ink">{video.title}</Text>
          <Text className="text-xs text-muted">
            {video.channel} · {formatTime(video.durationSeconds)}
          </Text>
        </View>
      </View>
      {state.warning !== '' && <Text className="text-xs text-muted">{state.warning}</Text>}
      <AppButton label="Watch on YouTube" variant="outline" onPress={onOpen} />
      {openError !== '' && <Text className="text-xs text-bad">{openError}</Text>}
    </Card>
  );
}
