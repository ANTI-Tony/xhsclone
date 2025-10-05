import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { postService } from '../services/postService';
import { Post } from '../types';

export default function ProfileScreen({ navigation }: any) {
    const { user, logout } = useAuth();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUserPosts();
    }, []);

    const loadUserPosts = async () => {
        try {
            const allPosts = await postService.getAllPosts();
            // 过滤出当前用户的笔记
            const userPosts = allPosts.filter(post => post.author.id === user?.id);
            setPosts(userPosts);
        } catch (error) {
            console.error('Failed to load posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            '确认登出',
            '你确定要退出登录吗？',
            [
                { text: '取消', style: 'cancel' },
                {
                    text: '确定',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                    },
                },
            ]
        );
    };

    const renderPost = ({ item }: { item: Post }) => (
        <TouchableOpacity
            style={styles.postItem}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
        >
            {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
            ) : (
                <View style={styles.postImagePlaceholder}>
                    <Ionicons name="document-text-outline" size={40} color="#ccc" />
                </View>
            )}
            <View style={styles.postInfo}>
                <Text style={styles.postTitle} numberOfLines={1}>
                    {item.title}
                </Text>
                <View style={styles.postStats}>
                    <View style={styles.stat}>
                        <Ionicons name="heart" size={14} color="#ff2442" />
                        <Text style={styles.statText}>{item.likeCount}</Text>
                    </View>
                    <View style={styles.stat}>
                        <Ionicons name="chatbubble" size={14} color="#666" />
                        <Text style={styles.statText}>{item.commentCount}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    if (!user) {
        return (
            <View style={styles.container}>
                <Text>未登录</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* 用户信息头部 */}
            <View style={styles.header}>
                <Image
                    source={{ uri: user.avatarUrl || 'https://via.placeholder.com/80' }}
                    style={styles.avatar}
                />
                <Text style={styles.username}>{user.username}</Text>
                <Text style={styles.email}>{user.email}</Text>
                {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

                <View style={styles.stats}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{posts.length}</Text>
                        <Text style={styles.statLabel}>笔记</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>
                            {posts.reduce((sum, post) => sum + post.likeCount, 0)}
                        </Text>
                        <Text style={styles.statLabel}>获赞</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color="#ff2442" />
                    <Text style={styles.logoutText}>退出登录</Text>
                </TouchableOpacity>
            </View>

            {/* 用户笔记列表 */}
            <View style={styles.postsSection}>
                <Text style={styles.sectionTitle}>我的笔记</Text>
                {loading ? (
                    <Text style={styles.emptyText}>加载中...</Text>
                ) : posts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="document-text-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>还没有发布笔记</Text>
                        <TouchableOpacity
                            style={styles.createButton}
                            onPress={() => navigation.navigate('CreatePost')}
                        >
                            <Text style={styles.createButtonText}>发布第一篇笔记</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={posts}
                        renderItem={renderPost}
                        keyExtractor={(item) => item.id.toString()}
                        numColumns={2}
                        columnWrapperStyle={styles.row}
                    />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        alignItems: 'center',
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginBottom: 12,
    },
    username: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    bio: {
        fontSize: 14,
        color: '#333',
        textAlign: 'center',
        marginBottom: 16,
    },
    stats: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 16,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
    },
    statDivider: {
        width: 1,
        height: 30,
        backgroundColor: '#e0e0e0',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#ff2442',
        borderRadius: 20,
        gap: 6,
    },
    logoutText: {
        color: '#ff2442',
        fontSize: 14,
        fontWeight: '600',
    },
    postsSection: {
        flex: 1,
        padding: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    postItem: {
        width: '48%',
        backgroundColor: '#f9f9f9',
        borderRadius: 8,
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: 120,
        resizeMode: 'cover',
    },
    postImagePlaceholder: {
        width: '100%',
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
    },
    postInfo: {
        padding: 8,
    },
    postTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
    },
    postStats: {
        flexDirection: 'row',
        gap: 12,
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: '#666',
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 12,
        marginBottom: 24,
    },
    createButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#ff2442',
        borderRadius: 20,
    },
    createButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});