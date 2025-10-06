import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Post } from '../services/postService';
import { getImageUrl } from '../config';

interface PostCardProps {
    post: Post;
    onPress: () => void;
    cardWidth?: number;
}

export default function PostCard({ post, onPress, cardWidth }: PostCardProps) {
    const imageUri = getImageUrl(post.imageUrl);
    const width = cardWidth || 180;

    // 🔍 调试日志
    console.log('=== PostCard Debug ===');
    console.log('Post ID:', post.id);
    console.log('Original imageUrl:', post.imageUrl);
    console.log('Processed imageUri:', imageUri);
    console.log('=====================');

    return (
        <TouchableOpacity
            style={[styles.card, { width }]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            {/* 图片区域 */}
            {imageUri ? (
                <Image
                    source={{ uri: imageUri }}
                    style={styles.image}
                    resizeMode="cover"
                    onError={(error) => {
                        console.log('Image load error:', error.nativeEvent.error);
                    }}
                />
            ) : (
                <View style={styles.placeholderImage}>
                    <Ionicons name="image-outline" size={50} color="#ccc" />
                </View>
            )}

            {/* 文字信息 */}
            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={2}>
                    {post.title}
                </Text>

                {/* 作者和互动信息 */}
                <View style={styles.footer}>
                    <View style={styles.author}>
                        <Ionicons name="person-circle-outline" size={16} color="#666" />
                        <Text style={styles.authorName} numberOfLines={1}>
                            {post.author?.username || '匿名用户'}
                        </Text>
                    </View>

                    <View style={styles.stats}>
                        <Ionicons name="heart-outline" size={14} color="#666" />
                        <Text style={styles.statText}>{post.likeCount || 0}</Text>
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
        marginBottom: 10,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    image: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    placeholderImage: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        padding: 10,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        lineHeight: 20,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    author: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    authorName: {
        fontSize: 12,
        color: '#666',
        marginLeft: 4,
    },
    stats: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 2,
    },
});