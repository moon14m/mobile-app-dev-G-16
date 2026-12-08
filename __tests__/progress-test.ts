import { isPassed, progressOf, progressSummary } from '@/models/progress';
import { Course, Enrollment, Quiz } from '@/models/types';
import { missingAnswers, scoreQuiz } from '@/features/quiz/scoring';

const quiz: Quiz = {
  id: 'q1',
  title: 'Quiz 1',
  dueDate: '2026-11-20',
  passMark: 60,
  questions: [
    { id: 'a', text: 'A?', options: ['1', '2', '3', '4'], correctIndex: 0 },
    { id: 'b', text: 'B?', options: ['1', '2', '3', '4'], correctIndex: 1 },
    { id: 'c', text: 'C?', options: ['1', '2', '3', '4'], correctIndex: 2 },
    { id: 'd', text: 'D?', options: ['1', '2', '3', '4'], correctIndex: 3 },
  ],
};

const course: Course = {
  id: 'c1',
  code: 'ICS314',
  title: 'Mobile Application Development',
  description: 'Test course',
  department: 'Software Engineering',
  credits: 3,
  instructorId: 'u1',
  syllabus: [],
  lectures: [
    { id: 'l1', title: 'L1', description: '', videoTitle: '', durationMin: 10, materials: [] },
    { id: 'l2', title: 'L2', description: '', videoTitle: '', durationMin: 10, materials: [] },
  ],
  labs: [{ id: 'b1', title: 'Lab 1', description: '', dueDate: '2026-11-10', materials: [] }],
  quizzes: [quiz],
  announcements: [],
};

const enrollment = (changes: Partial<Enrollment> = {}): Enrollment => ({
  userId: 'u4',
  courseId: 'c1',
  enrolledAt: '2026-10-01',
  doneIds: [],
  quizScores: {},
  bookmarks: [],
  positions: {},
  ...changes,
});

describe('progressOf', () => {
  test('is 0 when the student is not enrolled', () => {
    expect(progressOf(course, undefined)).toBe(0);
  });

  test('counts done lectures and labs plus passed quizzes out of everything', () => {
    expect(progressOf(course, enrollment({ doneIds: ['l1', 'b1'], quizScores: { q1: 75 } }))).toBe(75);
  });

  test('a failed quiz does not count, and unknown ids are ignored', () => {
    expect(progressOf(course, enrollment({ doneIds: ['l1', 'deleted-item'], quizScores: { q1: 40 } }))).toBe(25);
  });

  test('is 100 when everything is finished', () => {
    expect(progressOf(course, enrollment({ doneIds: ['l1', 'l2', 'b1'], quizScores: { q1: 100 } }))).toBe(100);
  });

  test('is 0 for a course with no content (no division by zero)', () => {
    const empty: Course = { ...course, lectures: [], labs: [], quizzes: [] };
    expect(progressOf(empty, enrollment())).toBe(0);
  });
});

describe('quiz scoring', () => {
  test('scoreQuiz gives the percent of correct answers', () => {
    expect(scoreQuiz(quiz, [0, 1, 2, 3])).toBe(100);
    expect(scoreQuiz(quiz, [0, 1, 0, 0])).toBe(50);
    expect(scoreQuiz(quiz, [3, 3, 3, 0])).toBe(0);
  });

  test('isPassed compares with the pass mark, and an unattempted quiz is not passed', () => {
    expect(isPassed(quiz, 60)).toBe(true);
    expect(isPassed(quiz, 59)).toBe(false);
    expect(isPassed(quiz, undefined)).toBe(false);
  });

  test('missingAnswers asks the student to answer every question', () => {
    expect(missingAnswers([0, -1, -1, 2], 4)).toBe('Answer all questions first (2 left).');
    expect(missingAnswers([0, 1, 2, 3], 4)).toBe('');
  });
});

describe('summaries', () => {
  test('progressSummary counts enrolled, completed and the rounded average', () => {
    expect(progressSummary([100, 50, 0])).toEqual({ enrolled: 3, completed: 1, average: 50 });
    expect(progressSummary([])).toEqual({ enrolled: 0, completed: 0, average: 0 });
  });
});
