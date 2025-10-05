import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    token: string;
    user: {
        id: number;
        username: string;
        email: string;
        avatarUrl?: string;
        bio?: string;
        createdAt: string;
    };
}

export const authService = {
    // 注册
    async register(data: RegisterRequest): Promise<AuthResponse> {
        const response = await api.post('/auth/register', data);
        await AsyncStorage.setItem('token', response.data.token);
        return response.data;
    },

    // 登录
    async login(data: LoginRequest): Promise<AuthResponse> {
        const response = await api.post('/auth/login', data);
        await AsyncStorage.setItem('token', response.data.token);
        return response.data;
    },

    // 获取当前用户
    async getCurrentUser() {
        const response = await api.get('/auth/me');
        return response.data;
    },

    // 登出
    async logout() {
        await AsyncStorage.removeItem('token');
    },
};