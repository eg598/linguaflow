import api from './api';
import { ProgressData, TestResult, PlacementQuestion, ApiResponse } from '../types';

export const progressService = {
  async getProgress(): Promise<ProgressData> {
    const res = await api.get<ApiResponse<ProgressData>>('/progress');
    return res.data.data!;
  },
  async getPlacementQuestions(): Promise<PlacementQuestion[]> {
    const res = await api.get<ApiResponse<PlacementQuestion[]>>('/tests/placement');
    return res.data.data!;
  },
  async submitPlacementTest(answers: Array<{ questionId: string; answer: string }>) {
    const res = await api.post('/tests/placement/submit', { answers });
    return res.data.data;
  },
  async getTestResults(): Promise<TestResult[]> {
    const res = await api.get<ApiResponse<TestResult[]>>('/tests/results');
    return res.data.data!;
  },
};
