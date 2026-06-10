import { Request } from 'express';
import { Role, Level, Skill, ExerciseType } from './enums';

export { Role, Level, Skill, ExerciseType } from './enums';

export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UpdateProfileDto {
  name?: string;
  avatar?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface SubmitTestDto {
  answers: Array<{ questionId: string; answer: string }>;
}

export interface SubmitExerciseDto {
  exerciseId: string;
  answer: unknown;
  timeSpent?: number;
}

export interface CreateLessonDto {
  title: string;
  description: string;
  skill: Skill;
  level: Level;
  order: number;
  duration?: number;
  xpReward?: number;
  imageUrl?: string;
}

export interface CreateExerciseDto {
  lessonId: string;
  type: ExerciseType;
  title: string;
  instruction: string;
  content: unknown;
  xpReward?: number;
  difficulty?: number;
  order?: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SkillScores {
  vocabulary: number;
  grammar: number;
  reading: number;
  listening: number;
}
