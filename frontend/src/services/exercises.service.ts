import api from './api';
import { Lesson, Exercise, ApiResponse } from '../types';

export const exercisesService = {
  async getLessons(params?: { skill?: string; level?: string }): Promise<Lesson[]> {
    const res = await api.get<ApiResponse<Lesson[]>>('/exercises/lessons', { params });
    return res.data.data!;
  },
  async getLessonById(id: string): Promise<Lesson> {
    const res = await api.get<ApiResponse<Lesson>>(`/exercises/lessons/${id}`);
    return res.data.data!;
  },
  async getExercises(params?: { lessonId?: string; type?: string }): Promise<Exercise[]> {
    const res = await api.get<ApiResponse<Exercise[]>>('/exercises', { params });
    return res.data.data!;
  },
  async submitExercise(data: { exerciseId: string; answer: unknown; timeSpent?: number }) {
    const res = await api.post('/exercises/submit', data);
    return res.data.data;
  },
};
