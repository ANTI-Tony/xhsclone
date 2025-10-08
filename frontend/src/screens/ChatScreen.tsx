import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    FlatList,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Image,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useChat } from '../contexts/ChatContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import type { Message } from '../services/ConversationService';

const ChatScreen = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { user } = useAuth(); // ⭐ 获取当前用户信息
    const params = route.params as { userId: number; username: string } | undefined;
    const userId = params?.userId || 0;
    const username = params?.username || '聊天';

    const { currentMessages, loadMessages, sendMessage } = useChat();
    const [inputText, setInputText] = useState('');
    const [otherUserAvatar, setOtherUserAvatar] = useState<string>(''); // ⭐ 对方头像
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        navigation.setOptions({ title: username });
        loadMessages(userId);

        // ⭐ 获取对方用户信息
        fetchOtherUserInfo();
    }, [userId, username, loadMessages, navigation]);

    // ⭐ 获取对方用户头像
    const fetchOtherUserInfo = async () => {
        try {
            const response = await api.get(`/users/${userId}`);
            setOtherUserAvatar(response.data.avatarUrl || '');
        } catch (error) {
            console.error('Failed to fetch user info:', error);
        }
    };

    useEffect(() => {
        if (currentMessages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [currentMessages]);

    const handleSend = () => {
        if (inputText.trim()) {
            sendMessage(userId, inputText.trim());
            setInputText('');
        }
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isMyMessage = item.senderId !== userId;

        return (
            <View style={styles.messageWrapper}>
                {/* ⭐ 对方头像 */}
                {!isMyMessage && (
                    otherUserAvatar && otherUserAvatar.trim() !== '' ? (
                        <Image
                            source={{ uri: otherUserAvatar }}
                            style={styles.messageAvatar}
                        />
                    ) : (
                        <View style={[styles.messageAvatar, styles.avatarPlaceholder]}>
                            <Text style={styles.avatarText}>
                                {username?.[0]?.toUpperCase() || '?'}
                            </Text>
                        </View>
                    )
                )}

                <View
                    style={[
                        styles.messageContainer,
                        isMyMessage ? styles.myMessage : styles.otherMessage,
                    ]}
                >
                    <View
                        style={[
                            styles.messageBubble,
                            isMyMessage ? styles.myBubble : styles.otherBubble,
                        ]}
                    >
                        <Text
                            style={[
                                styles.messageText,
                                isMyMessage ? styles.myText : styles.otherText,
                            ]}
                        >
                            {item.content}
                        </Text>
                    </View>
                </View>

                {/* ⭐ 我的头像 */}
                {isMyMessage && (
                    user?.avatarUrl && user.avatarUrl.trim() !== '' ? (
                        <Image
                            source={{ uri: user.avatarUrl }}
                            style={styles.messageAvatar}
                        />
                    ) : (
                        <View style={[styles.messageAvatar, styles.avatarPlaceholder, styles.myAvatarPlaceholder]}>
                            <Text style={styles.avatarText}>
                                {user?.username?.[0]?.toUpperCase() || '我'}
                            </Text>
                        </View>
                    )
                )}
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <FlatList
                ref={flatListRef}
                data={currentMessages}
                renderItem={renderMessage}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.messageList}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                showsVerticalScrollIndicator={false}
            />

            {/* 底部快捷表情栏 */}
            <View style={styles.quickReactions}>
                <TouchableOpacity
                    style={styles.quickReactionItem}
                    onPress={() => {
                        setInputText(prev => prev + '🎉');
                    }}
                >
                    <Text style={styles.quickReactionEmoji}>🎉</Text>
                    <Text style={styles.quickReactionLabel}>棒</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickReactionItem}
                    onPress={() => {
                        setInputText(prev => prev + '😂');
                    }}
                >
                    <Text style={styles.quickReactionEmoji}>😂</Text>
                    <Text style={styles.quickReactionLabel}>笑哭了</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickReactionItem}
                    onPress={() => {
                        setInputText(prev => prev + '❤️');
                    }}
                >
                    <Text style={styles.quickReactionEmoji}>❤️</Text>
                    <Text style={styles.quickReactionLabel}>心心眼</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickReactionItem}
                    onPress={() => {
                        setInputText(prev => prev + '🤔');
                    }}
                >
                    <Text style={styles.quickReactionEmoji}>🤔</Text>
                    <Text style={styles.quickReactionLabel}>呢</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickReactionItem}
                    onPress={() => {
                        setInputText(prev => prev + '😭');
                    }}
                >
                    <Text style={styles.quickReactionEmoji}>😭</Text>
                    <Text style={styles.quickReactionLabel}>抽泣</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickReactionItem}
                    onPress={() => {
                        setInputText(prev => prev + '😍');
                    }}
                >
                    <Text style={styles.quickReactionEmoji}>😍</Text>
                    <Text style={styles.quickReactionLabel}>开心</Text>
                </TouchableOpacity>
            </View>

            {/* 输入栏 */}
            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.voiceButton}>
                    <Text style={styles.voiceIcon}>🎤</Text>
                </TouchableOpacity>

                <TextInput
                    style={styles.input}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="发消息..."
                    placeholderTextColor="#999999"
                    multiline
                    maxLength={500}
                />

                <TouchableOpacity style={styles.emojiButton}>
                    <Text style={styles.emojiIcon}>😊</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.addButton}>
                    <Text style={styles.addIcon}>➕</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.sendButton,
                        !inputText.trim() && styles.sendButtonDisabled
                    ]}
                    onPress={handleSend}
                    disabled={!inputText.trim()}
                >
                    <Text style={styles.sendIcon}>✈️</Text>
                </TouchableOpacity>
            </View>

        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F7F7F7',
    },
    messageList: {
        padding: 12,
        paddingBottom: 8,
    },
    messageWrapper: {
        flexDirection: 'row',
        marginVertical: 6,
        alignItems: 'flex-end',
    },
    messageAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginHorizontal: 8,
    },
    // ⭐ 新增：头像占位符样式
    avatarPlaceholder: {
        backgroundColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    myAvatarPlaceholder: {
        backgroundColor: '#FF2442',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: 'bold',
    },
    messageContainer: {
        maxWidth: '65%',
    },
    myMessage: {
        alignItems: 'flex-end',
        marginLeft: 'auto',
    },
    otherMessage: {
        alignItems: 'flex-start',
    },
    messageBubble: {
        padding: 12,
        borderRadius: 12,
    },
    myBubble: {
        backgroundColor: '#95EC69',
    },
    otherBubble: {
        backgroundColor: '#FFFFFF',
    },
    messageText: {
        fontSize: 15,
        lineHeight: 21,
    },
    myText: {
        color: '#000000',
    },
    otherText: {
        color: '#000000',
    },
    quickReactions: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        justifyContent: 'space-around',
    },
    quickReactionItem: {
        alignItems: 'center',
        paddingHorizontal: 8,
    },
    quickReactionEmoji: {
        fontSize: 24,
        marginBottom: 2,
    },
    quickReactionLabel: {
        fontSize: 10,
        color: '#666666',
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 8,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
    },
    voiceButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    voiceIcon: {
        fontSize: 20,
    },
    input: {
        flex: 1,
        minHeight: 36,
        maxHeight: 100,
        backgroundColor: '#F5F5F5',
        borderRadius: 18,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginHorizontal: 8,
        fontSize: 15,
        color: '#000000',
    },
    emojiButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emojiIcon: {
        fontSize: 22,
    },
    addButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addIcon: {
        fontSize: 20,
    },
    sendButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#95EC69',
        borderRadius: 18,
        marginLeft: 4,
    },
    sendButtonDisabled: {
        backgroundColor: '#E0E0E0',
    },
    sendIcon: {
        fontSize: 18,
    },
});

export default ChatScreen;