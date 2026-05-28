import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { ERROR_MESSAGES } from '../utils/errorMessages';

const TOKEN_STORAGE_KEY = '@MiniStock:token';

export const api = axios.create({
  baseURL: 'https://dummyjson.com',
  timeout: 10000,
});

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);

      return Promise.reject(new Error(ERROR_MESSAGES.UNAUTHORIZED));
    }

    if (error.response?.status === 404) {
      return Promise.reject(new Error(ERROR_MESSAGES.NOT_FOUND));
    }

    if (error.response?.status && error.response.status >= 500) {
      return Promise.reject(new Error(ERROR_MESSAGES.SERVER_ERROR));
    }

    if (error.code === 'ECONNABORTED' || !error.response) {
      return Promise.reject(new Error(ERROR_MESSAGES.CONNECTION_ERROR));
    }

    return Promise.reject(new Error(ERROR_MESSAGES.DEFAULT));
  }
);

export { TOKEN_STORAGE_KEY };