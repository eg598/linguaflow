export type Role = 'USER' | 'ADMIN';
export type Skill = 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'LISTENING';
export type Level = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type ExerciseType = 'MULTIPLE_CHOICE' | 'FILL_IN_BLANKS' | 'MATCH_WORDS' | 'READING_COMPREHENSION';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: Role;
  level: Level;
  xp: number;
  streak: number;
  placementDone: boolean;
  createdAt: string;
  skillProgress?: SkillProgress[];
}

export interface SkillProgress {
  id: string;
  userId: string;
  skill: Skill;
  score: number;
  level: Level;
  totalXp: number;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  skill: Skill;
  level: Level;
  order: number;
  duration: number;
  xpReward: number;
  imageUrl?: string;
  isPublished: boolean;
  createdAt: string;
  exercises?: Exercise[];
  _count?: { exercises: number };
}

export interface Exercise {
  id: string;
  lessonId: string;
  type: ExerciseType;
  title: string;
  instruction: string;
  content: ExerciseContent;
  xpReward: number;
  difficulty: number;
  order: number;
  lesson?: { title: string; skill: Skill };
}

export interface ExerciseContent {
  question?: string;
  options?: string[];
  correctAnswer?: string;
  text?: string;
  blanks?: string[];
  answers?: string[] | Record<string, string>;
  pairs?: Array<{ left: string; right: string }>;
  questions?: Record<string, string>;
  explanation?: string;
  hint?: string;
}

export interface PlacementQuestion {
  id: string;
  skill: Skill;
  level: Level;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  order: number;
}

export interface TestResult {
  id: string;
  userId: string;
  type: string;
  vocabularyScore: number;
  grammarScore: number;
  readingScore: number;
  listeningScore: number;
  overallScore: number;
  level: Level;
  xpEarned: number;
  completedAt: string;
}

export interface Achievement {
  id: string;
  type: string;
  name: string;
  description: string;
  icon: string;
  xpReward: number;
}

export interface UserAchievement {
  id: string;
  achievementId: string;
  earnedAt: string;
  achievement: Achievement;
}

export interface UserActivity {
  id: string;
  date: string;
  xpEarned: number;
  lessonsCompleted: number;
  exercisesDone: number;
}

export interface ProgressData {
  user: { xp: number; level: Level; streak: number };
  skillProgress: SkillProgress[];
  recentActivity: UserActivity[];
  testHistory: TestResult[];
  weeklyXp: Array<{ date: string; xp: number; lessons: number }>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export const LEVEL_LABELS: Record<Level, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

export const SKILL_LABELS: Record<Skill, string> = {
  VOCABULARY: 'Vocabulary',
  GRAMMAR: 'Grammar',
  READING: 'Reading',
  LISTENING: 'Listening',
};

export const SKILL_COLORS: Record<Skill, string> = {
  VOCABULARY: '#7c3aed',
  GRAMMAR: '#2563eb',
  READING: '#059669',
  LISTENING: '#d97706',
};

export const SKILL_ICONS: Record<Skill, string> = {
  VOCABULARY: '📚',
  GRAMMAR: '✏️',
  READING: '📖',
  LISTENING: '🎧',
};

export const LEVEL_XP: Record<Level, number> = {
  BEGINNER: 0,
  INTERMEDIATE: 500,
  ADVANCED: 2000,
};

export type TaskType = 'MATCHING' | 'VOCABULARY' | 'GRAMMAR' | 'READING' | 'COMMUNICATION';

export interface Question {
  id: string;
  taskId: string;
  order: number;
  text: string;
  options: string[];
}

export interface Task {
  id: string;
  lessonId: string;
  order: number;
  title: string;
  type: TaskType;
  questions?: Question[];
}

export interface LessonProgress {
  lessonId: string;
  currentTaskOrder: number;
  currentQuestionOrder: number;
  completedTaskOrders: number[];
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface LessonWithProgress extends Lesson {
  tasks?: Task[];
  userProgress?: LessonProgress | null;
}

export interface AnswerResult {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  progress: LessonProgress;
  xpEarned: number;
  isTaskComplete: boolean;
  isLessonComplete: boolean;
}
