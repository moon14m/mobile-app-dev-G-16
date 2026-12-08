export type Role = 'student' | 'instructor';

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string;
  salt?: string;
  passwordHash?: string;
  role: Role;
  department: string;
  studentId?: string;
};

export type Lecture = {
  id: string;
  title: string;
  description: string;
  videoTitle: string;
  youtubeId?: string;
  durationMin: number;
  materials: string[];
};

export type Lab = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  materials: string[];
};

export type Question = {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
};

export type Quiz = {
  id: string;
  title: string;
  dueDate: string;
  passMark: number;
  questions: Question[];
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  date: string;
};

export type Course = {
  id: string;
  code: string;
  title: string;
  description: string;
  department: string;
  credits: number;
  instructorId: string;
  syllabus: string[];
  lectures: Lecture[];
  labs: Lab[];
  quizzes: Quiz[];
  announcements: Announcement[];
};

export type CourseInfo = Pick<Course, 'code' | 'title' | 'description' | 'department' | 'credits'>;

export type Bookmark = {
  id: string;
  lectureId: string;
  seconds: number;
  note: string;
};

export type Enrollment = {
  userId: string;
  courseId: string;
  enrolledAt: string;
  doneIds: string[];
  quizScores: Record<string, number>;
  bookmarks: Bookmark[];
  positions: Record<string, number>;
};

export type ForumPost = {
  id: string;
  courseId: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  body: string;
  rating: number | null;
  createdAt: string;
};

export type CourseEvent = {
  id: string;
  courseId: string;
  courseCode: string;
  kind: 'Lab' | 'Quiz';
  title: string;
  date: string;
};
