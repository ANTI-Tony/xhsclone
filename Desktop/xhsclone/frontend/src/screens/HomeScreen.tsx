import React, { useEffect, useState } from 'react';
import {
    View,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    RefreshControl,
    Dimensions,
} from 'react-native';
import { postService, Post } from '../services/postService';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import NetworkError from '../components/NetworkError';
import { useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 30) / 2; // 左右各10padding，中间10gap

export default function HomeScreen({ navigation }: any) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadPosts = async () => {
        try {
            setError(null);
            const data = await postService.getAllPosts();
            setPosts(data);
        } catch (err: any) {
            console.error('Failed to load posts:', err);
            setError(err.message || '加载失败');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPosts();
    }, []);

    useFocusEffect(
        React.useCallback(() => {
            loadPosts();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadPosts();
        setRefreshing(false);
    };

    // 将帖子分成左右两列
    const splitPostsIntoColumns = () => {
        const leftColumn: Post[] = [];
        const rightColumn: Post[] = [];

        posts.forEach((post, index) => {
            if (index % 2 === 0) {
                leftColumn.push(post);
            } else {
                rightColumn.push(post);
            }
        });

        return { leftColumn, rightColumn };
    };

    if (loading) {
        return <LoadingSpinner message="加载中..." />;
    }

    if (error) {
        return <NetworkError onRetry={loadPosts} message={error} />;
    }

    if (posts.length === 0) {
        return (
            <View style={styles.container}>
                <EmptyState
                    icon="images-outline"
                    title="还没有笔记"
                    message="成为第一个分享内容的人"
                    actionText="发布笔记"
                    onAction={() => navigation.navigate('CreatePost')}
                />
            </View>
        );
    }

    const { leftColumn, rightColumn } = splitPostsIntoColumns();

    return (
        <View style={styles.container}>
            <ScrollView
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.columnsContainer}>
                    {/* 左列 */}
                    <View style={styles.column}>
                        {leftColumn.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                onPress={() => navigation.navigate('PostDetail', { postId: post.id })}
                                cardWidth={CARD_WIDTH}
                            />
                        ))}
                    </View>

                    {/* 右列 */}
                    <View style={styles.column}>
                        {rightColumn.map((post) => (
                            <PostCard
                                key={post.id}
                                post={post}
                                onPress={() => navigation.navigate('PostDetail', { postId: post.id })}
                                cardWidth={CARD_WIDTH}
                            />
                        ))}
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollContent: {
        padding: 10,
    },
    columnsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    column: {
        width: CARD_WIDTH,
    },
});