import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 通过 Nginx 统一入口
const API_URL = 'http://192.168.0.250/chat';

export interface Conversation {
    userId: number;
    username: string;
    avatarUrl: string;
    lastMessage: string;
    lastTime: string;
    unreadCount: number;
}

export interface Message {
    id: number;
    senderId: number;
    receiverId: number;
    content: string;
    createdAt: string;
    read: boolean;
}

// 创建 axios 实例，自动带上 token
const apiClient = axios.create({
    baseURL: API_URL,
    timeout: 10000,
});

// 请求拦截器：自动添加 JWT token
apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

class ConversationService {
    // 获取会话列表
    async getConversations(): Promise<Conversation[]> {
        try {
            const response = await apiClient.get<Conversation[]>('/conversations');
            return response.data || [];
        } catch (error) {
            console.error('Failed to get conversations:', error);
            return [];
        }
    }

    // 获取与某个用户的聊天记录
    async getMessages(userId: number): Promise<Message[]> {
        try {
            const response = await apiClient.get<Message[]>('/messages', {
                params: { userId },
            });
            return response.data || [];
        } catch (error) {
            console.error('Failed to get messages:', error);
            return [];
        }
    }
}

const conversationService = new ConversationService();
export default conversationService;