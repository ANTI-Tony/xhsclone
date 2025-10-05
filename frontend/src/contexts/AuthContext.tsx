import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';
import { userService } from '../services/userService';
import { User, LoginRequest, RegisterRequest } from '../types';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (data: LoginRequest) => Promise<void>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;  // 🆕 添加这个
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        console.log('🔵 [AuthContext] 检查认证状态');
        try {
            const token = await AsyncStorage.getItem('token');
            console.log('🔑 [AuthContext] Token 存在:', !!token);

            if (token) {
                const userData = await authService.getCurrentUser();
                console.log('✅ [AuthContext] 用户已认证:', userData.email);
                setUser(userData);
            } else {
                console.log('⚠️ [AuthContext] 无 Token，未登录');
            }
        } catch (error) {
            console.error('❌ [AuthContext] 认证检查失败:', error);
            await AsyncStorage.removeItem('token');
        } finally {
            setIsLoading(false);
            console.log('✅ [AuthContext] 认证检查完成');
        }
    };

    const login = async (data: LoginRequest) => {
        console.log('🔵 [AuthContext] 执行登录:', data.email);
        const response = await authService.login(data);
        console.log('✅ [AuthContext] 设置用户信息:', response.user);
        setUser(response.user);
    };

    const register = async (data: RegisterRequest) => {
        console.log('🔵 [AuthContext] 执行注册:', data.email);
        const response = await authService.register(data);
        console.log('✅ [AuthContext] 设置用户信息:', response.user);
        setUser(response.user);
    };

    const logout = async () => {
        console.log('🔵 [AuthContext] 执行登出');
        await authService.logout();
        setUser(null);
        console.log('✅ [AuthContext] 用户已登出');
    };

    // 🆕 刷新用户信息
    const refreshUser = async () => {
        console.log('🔵 [AuthContext] 刷新用户信息');
        try {
            const userData = await userService.getCurrentUser();
            console.log('✅ [AuthContext] 用户信息已更新:', userData.email);
            setUser(userData);
        } catch (error) {
            console.error('❌ [AuthContext] 刷新用户信息失败:', error);
        }
    };

    console.log('🔄 [AuthContext] 当前状态:', {
        isLoading,
        isAuthenticated: !!user,
        userEmail: user?.email,
    });

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
                refreshUser,  // 🆕 添加到 context value
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};