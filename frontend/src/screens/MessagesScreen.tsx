import React, { useEffect } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    Image,
    StyleSheet,
    RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useChat } from '../contexts/ChatContext';
import type { Conversation } from '../services/ConversationService';

const MessagesScreen = () => {
    const navigation = useNavigation();
    const { conversations, loadConversations } = useChat();
    const [refreshing, setRefreshing] = React.useState(false);

    useEffect(() => {
        loadConversations();
    }, [loadConversations]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadConversations();
        setRefreshing(false);
    };

    const renderConversation = ({ item }: { item: Conversation }) => (
        <TouchableOpacity
            style={styles.conversationItem}
            onPress={() => navigation.navigate('Chat', {
                userId: item.userId,
                username: item.username
            })}
            activeOpacity={0.8}
        >
            {item.avatarUrl && item.avatarUrl.trim() !== '' ? (
                <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
            ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                    <Text style={styles.avatarText}>
                        {item.username?.[0]?.toUpperCase() || '?'}
                    </Text>
                </View>
            )}

            <View style={styles.conversationContent}>
                <View style={styles.topRow}>
                    <Text style={styles.username} numberOfLines={1}>
                        {item.username}
                    </Text>
                    <Text style={styles.time}>
                        {formatTime(item.lastTime)}
                    </Text>
                </View>

                <View style={styles.bottomRow}>
                    <Text style={styles.lastMessage} numberOfLines={1}>
                        {item.lastMessage}
                    </Text>
                    {item.unreadCount > 0 && (
                        <View style={styles.unreadBadge}>
                            <Text style={styles.unreadText}>
                                {item.unreadCount > 99 ? '99+' : item.unreadCount}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>消息</Text>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={styles.iconButton}>
                        <Text style={styles.iconText}>🔍</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <Text style={styles.iconText}>➕</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* 快捷入口 */}
            <View style={styles.quickAccess}>
                <TouchableOpacity style={styles.quickItem}>
                    <View style={[styles.quickIcon, { backgroundColor: '#FFF0F0' }]}>
                        <Text style={styles.quickEmoji}>❤️</Text>
                    </View>
                    <Text style={styles.quickText}>赞和收藏</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickItem}>
                    <View style={[styles.quickIcon, { backgroundColor: '#E8F4FF' }]}>
                        <Text style={styles.quickEmoji}>👤</Text>
                    </View>
                    <Text style={styles.quickText}>新增关注</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.quickItem}>
                    <View style={[styles.quickIcon, { backgroundColor: '#E8FFF0' }]}>
                        <Text style={styles.quickEmoji}>💬</Text>
                    </View>
                    <Text style={styles.quickText}>评论和@</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={conversations}
                renderItem={renderConversation}
                keyExtractor={(item) => item.userId.toString()}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>暂无消息</Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const formatTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const diffDays = Math.floor(diff / 86400000);

    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) {
        return date.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    if (diffDays === 1) return '昨天';
    if (diffDays < 7) {
        const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        return days[date.getDay()];
    }

    return date.toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit'
    });
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingTop: 50,
        backgroundColor: '#FFFFFF',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000000',
    },
    headerIcons: {
        flexDirection: 'row',
        gap: 12,
    },
    iconButton: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconText: {
        fontSize: 20,
    },
    quickAccess: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 16,
        justifyContent: 'space-around',
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5',
    },
    quickItem: {
        alignItems: 'center',
        gap: 8,
    },
    quickIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quickEmoji: {
        fontSize: 24,
    },
    quickText: {
        fontSize: 12,
        color: '#666666',
    },
    conversationItem: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: 12,
    },
    avatarPlaceholder: {
        backgroundColor: '#FF2442',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
    },
    conversationContent: {
        flex: 1,
        justifyContent: 'space-between',
        paddingVertical: 2,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    username: {
        fontSize: 16,
        fontWeight: '500',
        color: '#000000',
        flex: 1,
        marginRight: 8,
    },
    time: {
        fontSize: 12,
        color: '#999999',
    },
    bottomRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    lastMessage: {
        fontSize: 14,
        color: '#999999',
        flex: 1,
        marginRight: 8,
    },
    unreadBadge: {
        backgroundColor: '#FF2442',
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        paddingHorizontal: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unreadText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: '600',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        fontSize: 15,
        color: '#999999',
    },
});

export default MessagesScreen;