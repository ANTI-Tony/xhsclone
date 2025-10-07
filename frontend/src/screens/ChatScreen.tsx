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
import type { Message } from '../services/ConversationService';

// 小红书风格的帖子消息组件
const PostMessage = ({ content }: { content: string }) => {
    // 假设 content 是 JSON，包含帖子信息
    try {
        const post = JSON.parse(content);
        return (
            <View style={styles.postCard}>
                <Image source={{ uri: post.image }} style={styles.postImage} />
                <Text style={styles.postText} numberOfLines={2}>
                    {post.text}
                </Text>
                <View style={styles.postAuthor}>
                    <Image source={{ uri: post.authorAvatar }} style={styles.postAuthorAvatar} />
                    <Text style={styles.postAuthorName}>{post.authorName}</Text>
                </View>
                {/* 表情反应 */}
                <View style={styles.reactions}>
                    {post.reactions?.map((reaction: any, index: number) => (
                        <View key={index} style={styles.reactionItem}>
                            <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                            <Text style={styles.reactionText}>{reaction.text}</Text>
                        </View>
                    ))}
                </View>
            </View>
        );
    } catch {
        return <Text style={styles.messageText}>{content}</Text>;
    }
};

const ChatScreen = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const params = route.params as { userId: number; username: string } | undefined;
    const userId = params?.userId || 0;
    const username = params?.username || '聊天';

    const { currentMessages, loadMessages, sendMessage } = useChat();
    const [inputText, setInputText] = useState('');
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        navigation.setOptions({ title: username });
        loadMessages(userId);
    }, [userId, username, loadMessages, navigation]);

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
                {!isMyMessage && (
                    <Image
                        source={{ uri: 'https://placeholder.com/48x48' }}
                        style={styles.messageAvatar}
                    />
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

                {isMyMessage && (
                    <Image
                        source={{ uri: 'https://placeholder.com/48x48' }}
                        style={styles.messageAvatar}
                    />
                )}
            </View>
        );
    };

    const renderTimeStamp = (timestamp: string) => (
        <View style={styles.timestampContainer}>
            <Text style={styles.timestampText}>
                {formatMessageTime(timestamp)}
            </Text>
        </View>
    );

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
                <TouchableOpacity style={styles.quickReactionItem}>
                    <Text style={styles.quickReactionEmoji}>🎉</Text>
                    <Text style={styles.quickReactionLabel}>棒</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickReactionItem}>
                    <Text style={styles.quickReactionEmoji}>😂</Text>
                    <Text style={styles.quickReactionLabel}>笑哭了</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickReactionItem}>
                    <Text style={styles.quickReactionEmoji}>❤️</Text>
                    <Text style={styles.quickReactionLabel}>心心眼</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickReactionItem}>
                    <Text style={styles.quickReactionEmoji}>🤔</Text>
                    <Text style={styles.quickReactionLabel}>呢</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickReactionItem}>
                    <Text style={styles.quickReactionEmoji}>😭</Text>
                    <Text style={styles.quickReactionLabel}>抽泣</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickReactionItem}>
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

const formatMessageTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
    });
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
    timestampContainer: {
        alignItems: 'center',
        marginVertical: 16,
    },
    timestampText: {
        fontSize: 12,
        color: '#999999',
    },
    postCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        maxWidth: 260,
    },
    postImage: {
        width: '100%',
        height: 120,
        borderRadius: 8,
        marginBottom: 8,
    },
    postText: {
        fontSize: 14,
        color: '#333333',
        marginBottom: 8,
        lineHeight: 20,
    },
    postAuthor: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    postAuthorAvatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
        marginRight: 6,
    },
    postAuthorName: {
        fontSize: 12,
        color: '#666666',
    },
    reactions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 8,
    },
    reactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        gap: 4,
    },
    reactionEmoji: {
        fontSize: 14,
    },
    reactionText: {
        fontSize: 12,
        color: '#333333',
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