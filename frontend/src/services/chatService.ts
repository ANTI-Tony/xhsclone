import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ChatMessage {
    from: number;
    to: number;
    content: string;
    type: string;
    timestamp: string;
}

class ChatService {
    private ws: WebSocket | null = null;
    private listeners: ((message: ChatMessage) => void)[] = [];
    private reconnectTimer: NodeJS.Timeout | null = null;
    private isConnecting = false;

    async connect() {
        if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
            return;
        }

        this.isConnecting = true;

        try {
            const token = await AsyncStorage.getItem('token');
            if (!token) {
                throw new Error('No token found');
            }

            // 连接 WebSocket，带上 JWT token
            // 注意：React Native 的 WebSocket 不支持 headers
            // 需要通过 URL 参数传递 token
            this.ws = new WebSocket(`ws://localhost:8081/ws?token=${encodeURIComponent(token)}`);

            this.ws.onopen = () => {
                console.log('✅ WebSocket connected');
                this.isConnecting = false;
                if (this.reconnectTimer) {
                    clearTimeout(this.reconnectTimer);
                    this.reconnectTimer = null;
                }
            };

            this.ws.onmessage = (event) => {
                try {
                    const message: ChatMessage = JSON.parse(event.data);
                    console.log('📨 Received message:', message);

                    // 通知所有监听者
                    this.listeners.forEach(listener => listener(message));
                } catch (error) {
                    console.error('Failed to parse message:', error);
                }
            };

            this.ws.onerror = (error) => {
                console.error('❌ WebSocket error:', error);
            };

            this.ws.onclose = () => {
                console.log('🔌 WebSocket closed, reconnecting...');
                this.isConnecting = false;
                this.reconnect();
            };

        } catch (error) {
            console.error('Failed to connect:', error);
            this.isConnecting = false;
        }
    }

    private reconnect() {
        if (this.reconnectTimer) return;

        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            this.connect();
        }, 3000); // 3秒后重连
    }

    sendMessage(to: number, content: string): boolean {
        if (this.ws?.readyState !== WebSocket.OPEN) {
            console.error('WebSocket not connected');
            return false;
        }

        const message = {
            type: 'message',
            to,
            content,
        };

        this.ws.send(JSON.stringify(message));
        console.log('📤 Sent message:', message);
        return true;
    }

    isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }

    onMessage(callback: (message: ChatMessage) => void) {
        this.listeners.push(callback);

        // 返回取消订阅函数
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    disconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }

        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }

        this.listeners = [];
    }
}

const chatService = new ChatService();
export default chatService;