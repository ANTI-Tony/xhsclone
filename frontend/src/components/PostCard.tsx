import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Post } from '../types';

interface PostCardProps {
    post: Post;
    onPress: () => void;
}

export default function PostCard({ post, onPress }: PostCardProps) {
    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            {post.imageUrl && (
                <Image source={{ uri: post.imageUrl }} style={styles.image} />
            )}

            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={2}>
                    {post.title}
                </Text>

                <Text style={styles.text} numberOfLines={2}>
                    {post.content}
                </Text>

                <View style={styles.footer}>
                    <View style={styles.authorInfo}>
                        <Image
                            source={{ uri: post.author.avatarUrl || 'https://via.placeholder.com/24' }}
                            style={styles.avatar}
                        />
                        <Text style={styles.authorName} numberOfLines={1}>
                            {post.author.username}
                        </Text>
                    </View>

                    <View style={styles.stats}>
                        <View style={styles.statItem}>
                            <Ionicons name="heart-outline" size={16} color="#666" />
                            <Text style={styles.statText}>{post.likeCount}</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Ionicons name="chatbubble-outline" size={16} color="#666" />
                            <Text style={styles.statText}>{post.commentCount}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    image: {
        width: '100%',
        height: 200,
        resizeMode: 'cover',
    },
    content: {
        padding: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 6,
        color: '#333',
    },
    text: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
        lineHeight: 20,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    authorInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    avatar: {
        width: 24,
        height: 24,
        borderRadius: 12,
        marginRight: 6,
    },
    authorName: {
        fontSize: 12,
        color: '#333',
        fontWeight: '500',
        flex: 1,
    },
    stats: {
        flexDirection: 'row',
        gap: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: '#666',
    },
});