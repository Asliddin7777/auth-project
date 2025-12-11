import { User, AuthResponse } from '../types';
import { app } from '../server/app';

// This file now acts as the CLIENT HTTP LAYER (e.g., Axios or Fetch wrapper)
// It communicates with our simulated 'server/app.ts'

const apiRequest = async (method: string, endpoint: string, data?: any) => {
  const token = localStorage.getItem('secure_auth_token');
  const headers: any = {};
  if (token) {
    headers['authorization'] = `Bearer ${token}`;
  }

  const response = await app.handleRequest(method, endpoint, data, headers);

  if (response.statusCode >= 400) {
    throw { 
      status: response.statusCode, 
      message: response.body?.message || 'API Error' 
    };
  }

  return response.body;
};

export const mockBackend = {
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const res = await apiRequest('POST', '/api/auth/register', { name, email, password });
    
    return {
      user: res.user,
      accessToken: res.token,
      refreshToken: res.refreshToken
    };
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await apiRequest('POST', '/api/auth/login', { email, password });
    
    return {
      user: res.user,
      accessToken: res.token,
      refreshToken: res.refreshToken
    };
  },

  async getProfile(token: string): Promise<User> {
    // We don't actually need to pass token here as apiRequest pulls it from localStorage
    // but preserving signature for compatibility
    const res = await apiRequest('GET', '/api/auth/me');
    return res.data;
  },

  async getAllUsers(): Promise<User[]> {
    const res = await apiRequest('GET', '/api/users');
    return res.data.map((u: any) => ({ ...u, id: u._id })); // Map _id to id for frontend
  },

  async testApi(): Promise<{ success: true; message: string }> {
    return apiRequest('GET', '/api/test');
  },
};
