import api from './api';
import { LessonWithProgress, LessonProgress, AnswerResult, ApiResponse } from '../types';

export const lessonsService = {
  async getLessons(params?: { skill?: string; level?: string }): Promise<LessonWithProgress[]> {
    const res = await api.get<ApiResponse<LessonWithProgress[]>>('/lessons', { params });
    return res.data.data!;
  },

  async getLessonById(id: string): Promise<LessonWithProgress> {
    const res = await api.get<ApiResponse<LessonWithProgress>>(`/lessons/${id}`);
    return res.data.data!;
  },

  async getLessonProgress(id: string): Promise<LessonProgress | null> {
    const res = await api.get<ApiResponse<LessonProgress | null>>(`/lessons/${id}/progress`);
    return res.data.data ?? null;
  },

  async submitAnswer(lessonId: string, questionId: string, answer: string): Promise<AnswerResult> {
    const res = await api.post<ApiResponse<AnswerResult>>(`/lessons/${lessonId}/answer`, { questionId, answer });
    return res.data.data!;
  },

  async resetProgress(lessonId: string): Promise<void> {
    await api.delete(`/lessons/${lessonId}/progress`);
  },
};
