import { validateBookmark } from '@/features/courses/validation';
import { validateRegister, validateSignIn } from '@/features/auth/validation';
import { validateAnnouncement, validateCourseInfo, validateLecture } from '@/features/instructor/validation';
import { hasErrors } from '@/utils/validation';

describe('sign in and register forms', () => {
  test('sign in needs a valid email and a password', () => {
    expect(validateSignIn('', '')).toEqual({ email: 'Email is required.', password: 'Password is required.' });
    expect(validateSignIn('not-an-email', 'x').email).toBe('Enter a valid email address.');
    expect(hasErrors(validateSignIn('a@b.edu', 'secret1'))).toBe(false);
  });

  test('register checks the 6-digit student id and the password length', () => {
    const good = { name: 'Salma Adel', email: 'salma@bue.edu', password: 'abcdef', studentId: '241503' };
    expect(hasErrors(validateRegister(good))).toBe(false);
    expect(validateRegister({ ...good, studentId: '12345' }).studentId).toBe('Student ID is 6 digits.');
    expect(validateRegister({ ...good, studentId: '12345a' }).studentId).toBe('Student ID is 6 digits.');
    expect(validateRegister({ ...good, password: 'abc' }).password).toBe('Password must be at least 6 characters.');
    expect(validateRegister({ ...good, name: 'Al' }).name).toBe('Full name must be at least 3 characters.');
  });
});

describe('bookmark form', () => {
  test('time must be mm:ss and inside the video', () => {
    expect(validateBookmark('4.30', 'Good part', 42).time).toBe('Use the format mm:ss, e.g. 04:30.');
    expect(validateBookmark('50:00', 'Good part', 42).time).toBe('The video is only 42 minutes long.');
    expect(hasErrors(validateBookmark('04:30', 'Good part', 42))).toBe(false);
  });

  test('note is required and at least 3 characters', () => {
    expect(validateBookmark('04:30', '', 42).note).toBe('Note is required.');
    expect(validateBookmark('04:30', 'ab', 42).note).toBe('Note must be at least 3 characters.');
  });
});

describe('instructor forms', () => {
  const info = { code: 'ICS314', title: 'Mobile Apps', description: 'Build apps with Expo.', department: 'Software Engineering', credits: '3' };

  test('course info: code shape and credits range', () => {
    expect(hasErrors(validateCourseInfo(info))).toBe(false);
    expect(validateCourseInfo({ ...info, code: 'ics314' }).code).toBe('Code is 3 capital letters and 3 digits, e.g. ICS310.');
    expect(validateCourseInfo({ ...info, credits: '9' }).credits).toBe('Credits must be a whole number from 1 to 6.');
    expect(validateCourseInfo({ ...info, credits: '2.5' }).credits).toBe('Credits must be a whole number from 1 to 6.');
  });

  test('lecture: the YouTube link is optional, but must be valid when given', () => {
    const lecture = { title: 'Hooks', description: 'About hooks', videoTitle: 'Hooks', duration: '30', materials: '', youtube: '' };
    expect(hasErrors(validateLecture(lecture))).toBe(false);
    expect(hasErrors(validateLecture({ ...lecture, youtube: 'https://youtu.be/abcDEF12345' }))).toBe(false);
    expect(validateLecture({ ...lecture, youtube: 'https://example.com/video' }).youtube).toBe('Paste a YouTube link or the 11-character video id.');
    expect(validateLecture({ ...lecture, duration: '0' }).duration).toBe('Duration must be a whole number from 1 to 240.');
  });

  test('announcement needs a title and a message of at least 10 characters', () => {
    expect(validateAnnouncement({ title: '', body: '' })).toEqual({ title: 'Title is required.', body: 'Message is required.' });
    expect(validateAnnouncement({ title: 'Quiz moved', body: 'Short' }).body).toBe('Message must be at least 10 characters.');
  });
});
