import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/config/api';
import {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  ProfileResponse,
  User,
  AccountStatsResponse
} from '@/types/auth';

export class AuthService {
  static async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    return response.json();
  }

  static async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(data),
    });

    return response.json();
  }

  static async getProfile(): Promise<ProfileResponse> {
    const token = await this.getToken();

    const response = await fetch(`${API_URL}/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    return response.json();
  }

  static async logout(): Promise<void> {
    const token = await this.getToken();

    try {
      await fetch(`${API_URL}/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await this.clearAuth();
    }
  }

  static async saveAuth(token: string, user: User): Promise<void> {
    await AsyncStorage.setItem('token', token);
    await AsyncStorage.setItem('user', JSON.stringify(user));
  }

  static async getToken(): Promise<string | null> {
    return AsyncStorage.getItem('token');
  }

  static async getUser(): Promise<User | null> {
    const userJson = await AsyncStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  }

  static async clearAuth(): Promise<void> {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  }

  static async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return !!token;
  }

  static async getAccountStats(): Promise<AccountStatsResponse> {
    const token = await this.getToken();

    const response = await fetch(`${API_URL}/account/stats`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });
    return response.json();
  }
}