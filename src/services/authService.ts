import { api } from './api';
import { LoginCredentials, LoginResponse } from '../types/auth';

export async function login(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', credentials);

  return data;
}