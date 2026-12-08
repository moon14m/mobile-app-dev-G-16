import { useState } from 'react';
import { useAuth } from '@/store/AuthContext';
import { useCourses } from '@/store/CoursesContext';
import { useEnrollments } from '@/store/EnrollmentsContext';
import { parseTime } from '@/utils/format';
import { hasErrors } from '@/utils/validation';
import { validateBookmark } from '../validation';
import { useVideoInfo } from './useVideoInfo';

export function useLessonViewModel(courseId: string, itemId: string) {
  const { user, isInstructor } = useAuth();
  const courses = useCourses();
  const enrollments = useEnrollments();

  const course = courses.getCourse(courseId);
  const lecture = course?.lectures.find((l) => l.id === itemId);
  const lab = course?.labs.find((l) => l.id === itemId);
  const item = lecture ?? lab;
  const isStudent = !isInstructor;
  const enrollment = enrollments.enrollmentOf(courseId);
  const video = useVideoInfo(lecture?.youtubeId);

  const [time, setTime] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({ time: '', note: '' });

  function saveBookmark() {
    if (!lecture) return;
    const fieldErrors = validateBookmark(time, note, lecture.durationMin);
    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;
    enrollments.addBookmark(courseId, lecture.id, parseTime(time), note);
    setTime('');
    setNote('');
  }

  return {
    signedIn: !!user,
    loading: courses.loading || enrollments.loading,
    error: courses.error || enrollments.error,
    retry: () => {
      courses.reloadCourses();
      enrollments.reloadEnrollments();
    },
    allowed: !!course && !!item && enrollments.canOpen(course.id),
    course,
    lecture,
    lab,
    item,
    isStudent,
    done: !!item && !!enrollment?.doneIds.includes(item.id),
    toggleDone: () => item && enrollments.toggleDone(courseId, item.id),
    video,
    bookmarks: enrollment?.bookmarks.filter((b) => b.lectureId === itemId) ?? [],
    removeBookmark: (bookmarkId: string) => enrollments.removeBookmark(courseId, bookmarkId),
    bookmarkForm: {
      time,
      setTime,
      note,
      setNote,
      errors,
      save: saveBookmark,
    },
  };
}
