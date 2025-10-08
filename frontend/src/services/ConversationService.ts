import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.250:8082/api';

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
        console.log('🔑 [ConversationService] Token exists:', !!token);
        if (token) {
            console.log('🔑 [ConversationService] Token preview:', token.substring(0, 30) + '...');
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            console.warn('⚠️  [ConversationService] No token found in AsyncStorage');
        }
        console.log('📡 [ConversationService] Request:', config.method?.toUpperCase(), config.url);
        return config;
    },
    (error) => {
        console.error('❌ [ConversationService] Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// 响应拦截器：记录响应
apiClient.interceptors.response.use(
    (response) => {
        console.log('✅ [ConversationService] Response:', response.status, response.config.url);
        console.log('📦 [ConversationService] Data:', response.data);
        return response;
    },
    (error) => {
        console.error('❌ [ConversationService] Response error:', error.message);
        if (error.response) {
            console.error('❌ [ConversationService] Status:', error.response.status);
            console.error('❌ [ConversationService] Data:', error.response.data);
        } else if (error.request) {
            console.error('❌ [ConversationService] No response received');
            console.error('❌ [ConversationService] Request:', error.request);
        }
        return Promise.reject(error);
    }
);

class ConversationService {
    // 获取会话列表
    async getConversations(): Promise<Conversation[]> {
        try {
            console.log('📋 [ConversationService] Getting conversations...');
            const response = await apiClient.get<Conversation[]>('/conversations');

            console.log('✅ [ConversationService] Conversations received:', response.data?.length || 0);

            if (!response.data) {
                console.warn('⚠️  [ConversationService] Response data is null/undefined');
                return [];
            }

            if (response.data.length > 0) {
                console.log('📋 [ConversationService] First conversation:', JSON.stringify(response.data[0], null, 2));
            } else {
                console.log('📭 [ConversationService] No conversations found');
            }

            return response.data || [];
        } catch (error: any) {
            console.error('❌ [ConversationService] Failed to get conversations:', error.message);
            if (error.response) {
                console.error('❌ [ConversationService] Response status:', error.response.status);
                console.error('❌ [ConversationService] Response data:', error.response.data);
            }
            // ⚠️ 返回空数组而不是抛出错误，让 UI 可以继续渲染
            return [];
        }
    }

    // 获取与某个用户的聊天记录
    async getMessages(userId: number): Promise<Message[]> {
        try {
            console.log('💬 [ConversationService] Getting messages for user:', userId);
            const response = await apiClient.get<Message[]>('/messages', {
                params: { userId },
            });

            console.log('✅ [ConversationService] Messages received:', response.data?.length || 0);

            if (!response.data) {
                console.warn('⚠️  [ConversationService] Response data is null/undefined');
                return [];
            }

            return response.data || [];
        } catch (error: any) {
            console.error('❌ [ConversationService] Failed to get messages:', error.message);
            if (error.response) {
                console.error('❌ [ConversationService] Response status:', error.response.status);
                console.error('❌ [ConversationService] Response data:', error.response.data);
            }
            // ⚠️ 返回空数组而不是抛出错误
            return [];
        }
    }
}

const conversationService = new ConversationService();
export default conversationService;