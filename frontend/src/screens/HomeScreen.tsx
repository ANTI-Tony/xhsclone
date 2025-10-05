import React, { useEffect, useState } from 'react';
import {
    View,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    RefreshControl,
} from 'react-native';
import { postService, Post } from '../services/postService';
import { Ionicons } from '@expo/vector-icons';
import PostCard from '../components/PostCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import NetworkError from '../components/NetworkError';
import { useFocusEffect } from '@react-navigation/native';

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

    // 每次页面获得焦点时刷新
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

    return (
        <View style={styles.container}>
            <FlatList
                data={posts}
                renderItem={({ item }) => (
                    <PostCard
                        post={item}
                        onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
                    />
                )}
                keyExtractor={(item, index) => item.id?.toString() || `post-${index}`}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={styles.listContent}
            />
            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('CreatePost')}
            >
                <Ionicons name="add" size={30} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    listContent: {
        padding: 10,
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#ff2442',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
});