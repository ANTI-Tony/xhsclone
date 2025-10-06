import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import chatService, { ChatMessage } from '../services/chatService';
import conversationService, { Conversation, Message } from '../services/ConversationService';

interface ChatContextType {
    conversations: Conversation[];
    currentMessages: Message[];
    currentUserId: number | null;
    isConnected: boolean;
    loadConversations: () => Promise<void>;
    loadMessages: (userId: number) => Promise<void>;
    sendMessage: (to: number, content: string) => void;
    setCurrentUserId: (userId: number | null) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    // 加载会话列表
    const loadConversations = useCallback(async () => {
        const data = await conversationService.getConversations();
        setConversations(data);
    }, []);

    // 加载聊天记录
    const loadMessages = useCallback(async (userId: number) => {
        setCurrentUserId(userId);
        const data = await conversationService.getMessages(userId);
        setCurrentMessages(data);
    }, []);

    // 发送消息
    const sendMessage = useCallback((to: number, content: string) => {
        // 先尝试通过 WebSocket 发送
        if (isConnected) {
            const success = chatService.sendMessage(to, content);
            if (success) {
                // WebSocket 发送成功，乐观更新 UI
                const newMessage: Message = {
                    id: Date.now(),
                    senderId: 0, // 当前用户
                    receiverId: to,
                    content,
                    createdAt: new Date().toISOString(),
                    read: false,
                };

                if (currentUserId === to) {
                    setCurrentMessages(prev => [...prev, newMessage]);
                }
                return;
            }
        }

        // WebSocket 不可用，降级使用 HTTP API
        console.log('WebSocket unavailable, messages will be sent via HTTP API in future implementation');

        // 乐观更新 UI
        const newMessage: Message = {
            id: Date.now(),
            senderId: 0,
            receiverId: to,
            content,
            createdAt: new Date().toISOString(),
            read: false,
        };

        if (currentUserId === to) {
            setCurrentMessages(prev => [...prev, newMessage]);
        }

        // TODO: 实现 HTTP API 发送消息的备选方案
        // conversationService.sendMessage(to, content);
    }, [currentUserId, isConnected]);

    // 监听 WebSocket 连接状态和消息（非阻塞）
    useEffect(() => {
        // 尝试连接 WebSocket，但不阻塞 UI
        chatService.connect().catch(err => {
            console.log('WebSocket connection failed, will work in offline mode:', err);
        });

        // 监听新消息
        const unsubscribe = chatService.onMessage((message: ChatMessage) => {
            console.log('New message received:', message);

            const newMessage: Message = {
                id: Date.now(),
                senderId: message.from,
                receiverId: message.to,
                content: message.content,
                createdAt: message.timestamp,
                read: false,
            };

            // 如果正在和发送者聊天，添加到当前消息列表
            if (currentUserId === message.from) {
                setCurrentMessages(prev => [...prev, newMessage]);
            }

            // 更新会话列表
            loadConversations();
        });

        // 检查连接状态
        const checkConnection = setInterval(() => {
            // 简单的连接状态检测
            setIsConnected(chatService.isConnected());
        }, 5000);

        return () => {
            unsubscribe();
            clearInterval(checkConnection);
            // 不要断开连接，保持后台运行
            // chatService.disconnect();
        };
    }, [currentUserId, loadConversations]);

    return (
        <ChatContext.Provider
            value={{
                conversations,
                currentMessages,
                currentUserId,
                isConnected,
                loadConversations,
                loadMessages,
                sendMessage,
                setCurrentUserId,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within ChatProvider');
    }
    return context;
};