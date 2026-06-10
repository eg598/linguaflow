import api from './api';
import { User, ApiResponse } from '../types';

export interface LoginData { email: string; password: string }
export interface RegisterData { name: string; email: string; password: string }
export interface AuthResult { user: User; token: string }

export const authService = {
  async register(data: RegisterData): Promise<AuthResult> {
    const res = await api.post<ApiResponse<AuthResult>>('/auth/register', data);
    return res.data.data!;
  },
  async login(data: LoginData): Promise<AuthResult> {
    const res = await api.post<ApiResponse<AuthResult>>('/auth/login', data);
    return res.data.data!;
  },
  async getMe(): Promise<User> {
    const res = await api.get<ApiResponse<User>>('/auth/me');
    return res.data.data!;
  },
};
