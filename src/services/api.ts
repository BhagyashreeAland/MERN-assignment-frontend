import axios from 'axios';
import { User, ApiResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<{ id: string; name: string; email: string }>>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', data),
};

export const invoiceAPI = {
  create: (products: { name: string; quantity: number; rate: number }[]) =>
    api.post('/invoices', { products }),

  generatePDF: async (products: { name: string; quantity: number; rate: number }[]) => {
    try {
      const response = await api.post('/invoices/generate-pdf', { products }, { responseType: 'blob' });
      return response;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data instanceof Blob) {
        const text = await error.response.data.text();
        try {
          const json = JSON.parse(text) as { message?: string };
          throw { response: { data: { message: json.message || 'Failed to generate PDF' } } };
        } catch {
          throw error;
        }
      }
      throw error;
    }
  },

  getAll: () => api.get('/invoices'),
};

export default api;
