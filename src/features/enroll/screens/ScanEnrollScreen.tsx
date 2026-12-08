import { CameraView } from 'expo-camera';
import { Redirect, router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { Card } from '@/components/ui/Card';
import { ErrorView, LoadingView } from '@/components/ui/States';
import { useScanEnrollViewModel } from '../hooks/useScanEnrollViewModel';

const OUTCOME_COLOR = { success: 'text-good', info: 'text-brand', error: 'text-bad' } as const;

export default function ScanEnrollScreen() {
  const vm = useScanEnrollViewModel();

  if (!vm.signedIn) return <Redirect href="/sign-in" />;
  if (vm.loading) return <LoadingView label="Loading courses…" />;
  if (vm.error) return <ErrorView message={vm.error} />;

  function cameraArea() {
    if (vm.outcome) {
      return (
        <Card>
          <Text className={`text-base font-semibold ${OUTCOME_COLOR[vm.outcome.kind]}`}>{vm.outcome.message}</Text>
          {vm.outcome.courseId && <AppButton label="Open course" onPress={() => router.replace(`/course/${vm.outcome!.courseId}`)} />}
          <AppButton label="Scan another code" variant="outline" onPress={vm.scanAgain} />
        </Card>
      );
    }
    if (!vm.permission) return <LoadingView label="Checking camera permission…" />;
    if (!vm.permission.granted) {
      return (
        <Card>
          <Text className="font-semibold text-ink">Camera access is needed</Text>
          <Text className="text-sm text-muted">FormaLearn uses the camera only to read the QR code of a course. Nothing is recorded or saved.</Text>
          {vm.permission.canAskAgain ? (
            <AppButton label="Allow camera" onPress={vm.askForCamera} />
          ) : (
            <AppButton label="Open settings" onPress={vm.openSettings} />
          )}
          <Text className="text-xs text-muted">You can still enroll by typing the course code below.</Text>
        </Card>
      );
    }
    if (vm.cameraError) {
      return (
        <Card>
          <Text className="text-sm text-bad">{vm.cameraError}</Text>
          <AppButton label="Try again" variant="outline" onPress={vm.scanAgain} />
        </Card>
      );
    }
    return (
      <View className="h-72 overflow-hidden rounded-lg bg-ink">
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => vm.onScanned(data)}
          onMountError={(e) => vm.onCameraError(e.message)}
        />
      </View>
    );
  }

  return (
    <ScrollView contentContainerClassName="gap-4 p-4" keyboardShouldPersistTaps="handled">
      <Text className="text-sm text-muted">Point the camera at the QR code your instructor shows for the course.</Text>
      {cameraArea()}

      <Card>
        <Text className="font-semibold text-ink">No camera? Type the course code</Text>
        <AppInput
          label="Course code"
          value={vm.manual.code}
          onChangeText={vm.manual.setCode}
          error={vm.manual.error}
          placeholder="ICS314"
          autoCapitalize="characters"
        />
        <AppButton label="Enroll with code" variant="outline" onPress={vm.manual.submit} />
      </Card>
    </ScrollView>
  );
}
