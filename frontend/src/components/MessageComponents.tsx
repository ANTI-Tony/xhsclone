import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

// 笔记分享卡片
export const NoteCard = ({ note }: { note: any }) => {
    return (
        <TouchableOpacity style={styles.noteCard} activeOpacity={0.9}>
            <Image source={{ uri: note.coverImage }} style={styles.noteImage} />
            <View style={styles.noteContent}>
                <Text style={styles.noteTitle} numberOfLines={2}>
                    {note.title}
                </Text>
                <View style={styles.noteAuthor}>
                    <Image source={{ uri: note.authorAvatar }} style={styles.authorAvatar} />
                    <Text style={styles.authorName}>{note.authorName}</Text>
                </View>
            </View>
            {/* 快捷反应 */}
            {note.reactions && (
                <View style={styles.reactions}>
                    {note.reactions.map((reaction: any, index: number) => (
                        <View key={index} style={styles.reactionBubble}>
                            <Text style={styles.reactionEmoji}>{reaction.emoji}</Text>
                            <Text style={styles.reactionText}>{reaction.label}</Text>
                        </View>
                    ))}
                </View>
            )}
        </TouchableOpacity>
    );
};

// 系统消息
export const SystemMessage = ({ content }: { content: string }) => {
    return (
        <View style={styles.systemMessage}>
            <Text style={styles.systemText}>{content}</Text>
        </View>
    );
};

// 时间分隔符
export const TimeStamp = ({ time }: { time: string }) => {
    return (
        <View style={styles.timestamp}>
            <Text style={styles.timestampText}>{time}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    // 笔记卡片
    noteCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        overflow: 'hidden',
        maxWidth: 240,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    noteImage: {
        width: '100%',
        height: 160,
        backgroundColor: '#F5F5F5',
    },
    noteContent: {
        padding: 12,
    },
    noteTitle: {
        fontSize: 14,
        color: '#333333',
        lineHeight: 20,
        marginBottom: 8,
        fontWeight: '500',
    },
    noteAuthor: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    authorAvatar: {
        width: 20,
        height: 20,
        borderRadius: 10,
        marginRight: 6,
    },
    authorName: {
        fontSize: 12,
        color: '#666666',
    },
    reactions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
        padding: 12,
        paddingTop: 0,
    },
    reactionBubble: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 14,
        paddingHorizontal: 10,
        paddingVertical: 5,
        gap: 4,
    },
    reactionEmoji: {
        fontSize: 16,
    },
    reactionText: {
        fontSize: 11,
        color: '#333333',
    },

    // 系统消息
    systemMessage: {
        alignSelf: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#F0F0F0',
        borderRadius: 4,
        marginVertical: 8,
    },
    systemText: {
        fontSize: 12,
        color: '#999999',
    },

    // 时间戳
    timestamp: {
        alignSelf: 'center',
        marginVertical: 16,
    },
    timestampText: {
        fontSize: 12,
        color: '#999999',
    },
});

export default { NoteCard, SystemMessage, TimeStamp };