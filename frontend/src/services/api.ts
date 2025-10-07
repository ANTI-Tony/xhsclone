import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 统一的 API 配置
const BASE_URL = __DEV__ ? 'http://192.168.0.250' : 'https://your-domain.com';

export const API_ENDPOINTS = {
    // Spring Boot 后端
    BACKEND: `${BASE_URL}:8080/api`,
    // Go 聊天服务
    CHAT: `${BASE_URL}:8081/api`,
    // WebSocket
    WS: `ws://${BASE_URL.replace('http://', '')}:8081/ws`,
};

// Spring Boot API 客户端
const api = axios.create({
    baseURL: API_ENDPOINTS.BACKEND,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// 聊天 API 客户端
const chatApi = axios.create({
    baseURL: API_ENDPOINTS.CHAT,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

// 请求拦截器：自动添加 Token
const addTokenInterceptor = async (config: any) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
};

// 响应拦截器：处理 401 错误
const handle401Interceptor = async (error: any) => {
    if (error.response?.status === 401) {
        await AsyncStorage.removeItem('token');
        // 可以触发导航到登录页
    }
    return Promise.reject(error);
};

// 为两个客户端添加拦截器
api.interceptors.request.use(addTokenInterceptor, (error) => Promise.reject(error));
api.interceptors.response.use((response) => response, handle401Interceptor);

chatApi.interceptors.request.use(addTokenInterceptor, (error) => Promise.reject(error));
chatApi.interceptors.response.use((response) => response, handle401Interceptor);

export { chatApi };
export default api;