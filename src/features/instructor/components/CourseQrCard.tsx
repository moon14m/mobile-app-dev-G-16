import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { buildEnrollLink } from '@/utils/enrollLink';

export function CourseQrCard({ courseCode }: { courseCode: string }) {
  const [failed, setFailed] = useState(false);
  const link = buildEnrollLink(courseCode);
  const uri = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(link)}`;

  return (
    <Card>
      <Text className="font-semibold text-ink">Enrollment QR code</Text>
      <Text className="text-sm text-muted">Show this to students. They scan it with the app to join {courseCode}.</Text>
      <View className="items-center">
        {failed ? (
          <Text className="py-6 text-sm text-bad">The QR image could not load. Students can type the code {courseCode} instead.</Text>
        ) : (
          <Image source={{ uri }} accessibilityLabel={`QR code to enroll in ${courseCode}`} className="h-48 w-48" onError={() => setFailed(true)} />
        )}
      </View>
    </Card>
  );
}
