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
        console.log('🔵 [Register] 发送注册请求:', data.email);
        try {
            const response = await api.post('/auth/register', data);
            console.log('✅ [Register] 注册成功:', response.data);
            await AsyncStorage.setItem('token', response.data.token);
            return response.data;
        } catch (error: any) {
            console.error('❌ [Register] 注册失败:', error.response?.data || error.message);
            throw error;
        }
    },

    // 登录
    async login(data: LoginRequest): Promise<AuthResponse> {
        console.log('🔵 [Login] 发送登录请求:', data.email);
        try {
            const response = await api.post('/auth/login', data);
            console.log('✅ [Login] 登录成功:', response.data);
            console.log('🔑 [Login] Token:', response.data.token);
            await AsyncStorage.setItem('token', response.data.token);
            return response.data;
        } catch (error: any) {
            console.error('❌ [Login] 登录失败:', error.response?.data || error.message);
            throw error;
        }
    },

    // 获取当前用户
    async getCurrentUser() {
        console.log('🔵 [GetUser] 获取当前用户信息');
        try {
            const response = await api.get('/auth/me');
            console.log('✅ [GetUser] 获取成功:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('❌ [GetUser] 获取失败:', error.response?.data || error.message);
            throw error;
        }
    },

    // 登出
    async logout() {
        console.log('🔵 [Logout] 登出');
        await AsyncStorage.removeItem('token');
        console.log('✅ [Logout] Token 已清除');
    },
};