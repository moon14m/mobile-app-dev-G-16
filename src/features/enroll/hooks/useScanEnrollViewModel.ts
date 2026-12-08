import { useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Linking } from 'react-native';
import { useAuth } from '@/store/AuthContext';
import { useCourses } from '@/store/CoursesContext';
import { useEnrollments } from '@/store/EnrollmentsContext';
import { parseEnrollCode } from '@/utils/enrollLink';

export type ScanOutcome = { kind: 'success' | 'info' | 'error'; message: string; courseId?: string };

async function vibrate(kind: ScanOutcome['kind']) {
  try {
    const type = {
      success: Haptics.NotificationFeedbackType.Success,
      info: Haptics.NotificationFeedbackType.Warning,
      error: Haptics.NotificationFeedbackType.Error,
    }[kind];
    await Haptics.notificationAsync(type);
  } catch {}
}

export function useScanEnrollViewModel() {
  const { user, isInstructor } = useAuth();
  const { courses, loading: coursesLoading, error: coursesError } = useCourses();
  const enrollments = useEnrollments();
  const [permission, requestPermission] = useCameraPermissions();

  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState('');
  const locked = useRef(false);

  function handleCode(text: string): ScanOutcome {
    if (isInstructor) return { kind: 'error', message: 'Only students can enroll in a course.' };

    const parsed = parseEnrollCode(text);
    if (!parsed.ok) return { kind: 'error', message: parsed.error };

    const course = courses.find((c) => c.code === parsed.code);
    if (!course) return { kind: 'error', message: `No course has the code ${parsed.code}.` };
    if (enrollments.enrollmentOf(course.id)) {
      return { kind: 'info', message: `You are already enrolled in ${course.code} · ${course.title}.`, courseId: course.id };
    }
    enrollments.enroll(course.id);
    return { kind: 'success', message: `Enrolled in ${course.code} · ${course.title}.`, courseId: course.id };
  }

  function finish(result: ScanOutcome) {
    setOutcome(result);
    vibrate(result.kind);
  }

  function onScanned(data: string) {
    if (locked.current) return;
    locked.current = true;
    finish(handleCode(data));
  }

  function submitManual() {
    const parsed = parseEnrollCode(manualCode);
    setManualError(parsed.ok ? '' : parsed.error);
    if (!parsed.ok) return;
    locked.current = true;
    finish(handleCode(manualCode));
    setManualCode('');
  }

  function scanAgain() {
    locked.current = false;
    setOutcome(null);
    setCameraError('');
  }

  return {
    signedIn: !!user,
    loading: coursesLoading || enrollments.loading,
    error: coursesError || enrollments.error,
    permission,
    askForCamera: requestPermission,
    openSettings: () => Linking.openSettings().catch(() => setCameraError('Could not open the settings. Open them from your phone.')),
    cameraError,
    onCameraError: (message: string) => setCameraError(message || 'The camera could not start.'),
    outcome,
    onScanned,
    scanAgain,
    manual: { code: manualCode, setCode: setManualCode, error: manualError, submit: submitManual },
  };
}
