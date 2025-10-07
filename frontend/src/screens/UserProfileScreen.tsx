import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    FlatList,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';

interface User {
    id: number;
    username: string;
    email: string;
    avatarUrl: string | null;
    bio: string | null;
}

interface Post {
    id: number;
    title: string;
    imageUrl: string;
    likeCount: number;
}

const UserProfileScreen = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { userId } = route.params as { userId: number };

    const [user, setUser] = useState<User | null>(null);
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);

    useEffect(() => {
        loadUserProfile();
    }, [userId]);

    const loadUserProfile = async () => {
        try {
            setLoading(true);
            // 获取用户信息
            const userResponse = await api.get(`/users/${userId}`);
            setUser(userResponse.data);

            // 获取用户的帖子
            const postsResponse = await api.get(`/users/${userId}/posts`);
            setPosts(postsResponse.data);

            // TODO: 检查是否已关注
            // const followResponse = await api.get(`/users/${userId}/follow-status`);
            // setIsFollowing(followResponse.data.isFollowing);
        } catch (error) {
            console.error('Failed to load user profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        try {
            if (isFollowing) {
                await api.delete(`/users/${userId}/follow`);
                setIsFollowing(false);
            } else {
                await api.post(`/users/${userId}/follow`);
                setIsFollowing(true);
            }
        } catch (error) {
            console.error('Failed to toggle follow:', error);
        }
    };

    const handleSendMessage = () => {
        if (!user) return;

        // 跳转到聊天界面
        navigation.navigate('Chat', {
            userId: user.id,
            username: user.username,
        });
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ff2442" />
            </View>
        );
    }

    if (!user) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>用户不存在</Text>
            </View>
        );
    }

    const renderPost = ({ item }: { item: Post }) => (
        <TouchableOpacity
            style={styles.postItem}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
        >
            <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
            <View style={styles.postOverlay}>
                <View style={styles.postInfo}>
                    <Ionicons name="heart" size={14} color="#fff" />
                    <Text style={styles.postLikes}>{item.likeCount}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* 头部背景 */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="chevron-back" size={28} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.moreButton}>
                    <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* 用户信息 */}
                <View style={styles.profileSection}>
                    <Image
                        source={{
                            uri: user.avatarUrl || 'https://via.placeholder.com/100',
                        }}
                        style={styles.avatar}
                    />
                    <Text style={styles.username}>{user.username}</Text>
                    <Text style={styles.userId}>小红书号: {user.id}</Text>
                    {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

                    {/* 统计信息 */}
                    <View style={styles.statsContainer}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{posts.length}</Text>
                            <Text style={styles.statLabel}>笔记</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>0</Text>
                            <Text style={styles.statLabel}>粉丝</Text>
                        </View>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>0</Text>
                            <Text style={styles.statLabel}>获赞与收藏</Text>
                        </View>
                    </View>

                    {/* 操作按钮 */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[
                                styles.followButton,
                                isFollowing && styles.followingButton,
                            ]}
                            onPress={handleFollow}
                        >
                            <Text
                                style={[
                                    styles.followButtonText,
                                    isFollowing && styles.followingButtonText,
                                ]}
                            >
                                {isFollowing ? '已关注' : '关注'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.messageButton}
                            onPress={handleSendMessage}
                        >
                            <Ionicons name="chatbubble-outline" size={20} color="#333" />
                            <Text style={styles.messageButtonText}>私信</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Tab 切换 */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity style={styles.tab}>
                        <Text style={styles.tabTextActive}>笔记</Text>
                        <View style={styles.tabIndicator} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.tab}>
                        <Text style={styles.tabText}>收藏</Text>
                    </TouchableOpacity>
                </View>

                {/* 笔记列表 */}
                <View style={styles.postsGrid}>
                    {posts.map((post) => (
                        <View key={post.id} style={styles.postWrapper}>
                            {renderPost({ item: post })}
                        </View>
                    ))}
                </View>

                {posts.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>暂无笔记</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 16,
        color: '#999',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 50,
        paddingHorizontal: 16,
        paddingBottom: 16,
        backgroundColor: '#6C7A89',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    moreButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    profileSection: {
        alignItems: 'center',
        paddingTop: 20,
        paddingBottom: 30,
        backgroundColor: '#fff',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        marginBottom: 12,
    },
    username: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    userId: {
        fontSize: 13,
        color: '#999',
        marginBottom: 8,
    },
    bio: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        paddingHorizontal: 40,
        marginTop: 8,
    },
    statsContainer: {
        flexDirection: 'row',
        marginTop: 20,
        marginBottom: 20,
    },
    statItem: {
        alignItems: 'center',
        marginHorizontal: 30,
    },
    statNumber: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    statLabel: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    actionButtons: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        gap: 12,
    },
    followButton: {
        flex: 1,
        backgroundColor: '#ff2442',
        paddingVertical: 12,
        borderRadius: 20,
        alignItems: 'center',
    },
    followingButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ff2442',
    },
    followButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
    followingButtonText: {
        color: '#ff2442',
    },
    messageButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 20,
        gap: 6,
    },
    messageButtonText: {
        color: '#333',
        fontSize: 15,
        fontWeight: '600',
    },
    tabContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
    },
    tabText: {
        fontSize: 15,
        color: '#999',
    },
    tabTextActive: {
        fontSize: 15,
        color: '#333',
        fontWeight: '600',
    },
    tabIndicator: {
        position: 'absolute',
        bottom: 0,
        width: 30,
        height: 2,
        backgroundColor: '#ff2442',
    },
    postsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: 2,
    },
    postWrapper: {
        width: '33.33%',
        padding: 2,
    },
    postItem: {
        aspectRatio: 3 / 4,
        backgroundColor: '#f5f5f5',
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    postOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 8,
    },
    postInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    postLikes: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyContainer: {
        paddingTop: 100,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 15,
        color: '#999',
    },
});

export default UserProfileScreen;