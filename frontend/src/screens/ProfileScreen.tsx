import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    Dimensions,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';
import { postService } from '../services/postService';
import { userService } from '../services/userService';
import { Post } from '../types';
import { getImageUrl } from '../config';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 30) / 2;

type TabType = 'notes' | 'liked' | 'collected';

export default function ProfileScreen({ navigation }: any) {
    const { user, logout, refreshUser } = useAuth();
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>('notes');

    useEffect(() => {
        loadUserPosts();
    }, []);

    const loadUserPosts = async () => {
        try {
            const allPosts = await postService.getAllPosts();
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

    const handlePickAvatar = async () => {
        try {
            console.log('📸 Opening image picker...');

            // 请求相册权限
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('提示', '需要相册权限才能上传头像');
                return;
            }

            // 打开图片选择器
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'images' as any,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            console.log('📸 Image picker result:', result);

            if (!result.canceled && result.assets[0]) {
                setUploadingAvatar(true);

                try {
                    console.log('📤 Uploading avatar:', result.assets[0].uri);
                    const updatedUser = await userService.updateAvatar(result.assets[0].uri);

                    console.log('✅ Avatar uploaded:', updatedUser);

                    // 刷新用户信息
                    if (refreshUser) {
                        await refreshUser();
                    }

                    Alert.alert('成功', '头像更新成功');
                } catch (error: any) {
                    console.error('❌ Avatar upload failed:', error);
                    console.error('❌ Error response:', error.response?.data);
                    Alert.alert('失败', error.response?.data?.message || '头像上传失败');
                } finally {
                    setUploadingAvatar(false);
                }
            }
        } catch (error) {
            console.error('❌ Error picking image:', error);
            Alert.alert('错误', '选择图片失败');
            setUploadingAvatar(false);
        }
    };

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

    const renderPostCard = (post: Post) => {
        const imageUri = getImageUrl(post.imageUrl);

        return (
            <TouchableOpacity
                key={post.id}
                style={styles.postCard}
                onPress={() => navigation.navigate('PostDetail', { postId: post.id })}
            >
                {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.postImage} />
                ) : (
                    <View style={styles.postImagePlaceholder}>
                        <Ionicons name="document-text-outline" size={40} color="#ccc" />
                    </View>
                )}
                <View style={styles.postOverlay}>
                    <Text style={styles.postTitle} numberOfLines={2}>
                        {post.title}
                    </Text>
                    <View style={styles.postStats}>
                        <View style={styles.stat}>
                            <Ionicons name="heart" size={12} color="#fff" />
                            <Text style={styles.statText}>{post.likeCount}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const { leftColumn, rightColumn } = splitPostsIntoColumns();

    if (!user) {
        return (
            <View style={styles.container}>
                <Text>未登录</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            {/* 顶部背景和用户信息 */}
            <View style={styles.headerSection}>
                {/* 背景图 */}
                <Image
                    source={{ uri: user.avatarUrl || 'https://via.placeholder.com/400x200' }}
                    style={styles.coverImage}
                    blurRadius={20}
                />

                {/* 设置按钮 */}
                <TouchableOpacity style={styles.settingsButton} onPress={handleLogout}>
                    <Ionicons name="settings-outline" size={24} color="#fff" />
                </TouchableOpacity>

                {/* 用户信息 */}
                <View style={styles.userInfo}>
                    <TouchableOpacity
                        style={styles.avatarContainer}
                        onPress={handlePickAvatar}
                        disabled={uploadingAvatar}
                    >
                        {/* ⭐ 头像：空时显示占位符 */}
                        {user.avatarUrl && user.avatarUrl.trim() !== '' ? (
                            <Image
                                source={{ uri: user.avatarUrl }}
                                style={styles.avatar}
                            />
                        ) : (
                            <View style={[styles.avatar, styles.avatarPlaceholderBg]}>
                                <Text style={styles.avatarPlaceholderText}>
                                    {user.username?.[0]?.toUpperCase() || '?'}
                                </Text>
                            </View>
                        )}

                        {uploadingAvatar ? (
                            <View style={styles.avatarOverlay}>
                                <ActivityIndicator color="#fff" />
                            </View>
                        ) : (
                            <View style={styles.avatarEdit}>
                                <Ionicons name="camera" size={16} color="#fff" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.username}>{user.username}</Text>
                    {user.bio && <Text style={styles.bio}>{user.bio}</Text>}
                    <Text style={styles.userId}>小红书号：{user.email?.split('@')[0]}</Text>
                </View>
            </View>

            {/* 统计数据 */}
            <View style={styles.statsSection}>
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>关注</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>0</Text>
                    <Text style={styles.statLabel}>粉丝</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statValue}>
                        {posts.reduce((sum, post) => sum + post.likeCount, 0)}
                    </Text>
                    <Text style={styles.statLabel}>获赞与收藏</Text>
                </View>
            </View>

            {/* 编辑资料按钮 */}
            <TouchableOpacity
                style={styles.editButton}
                onPress={() => navigation.navigate('EditProfile')}
            >
                <Text style={styles.editButtonText}>编辑资料</Text>
            </TouchableOpacity>

            {/* 标签页 */}
            <View style={styles.tabBar}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'notes' && styles.tabActive]}
                    onPress={() => setActiveTab('notes')}
                >
                    <Ionicons
                        name="grid-outline"
                        size={20}
                        color={activeTab === 'notes' ? '#000' : '#999'}
                    />
                    <Text style={[styles.tabText, activeTab === 'notes' && styles.tabTextActive]}>
                        笔记
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 'liked' && styles.tabActive]}
                    onPress={() => setActiveTab('liked')}
                >
                    <Ionicons
                        name="heart-outline"
                        size={20}
                        color={activeTab === 'liked' ? '#000' : '#999'}
                    />
                    <Text style={[styles.tabText, activeTab === 'liked' && styles.tabTextActive]}>
                        赞过
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 'collected' && styles.tabActive]}
                    onPress={() => setActiveTab('collected')}
                >
                    <Ionicons
                        name="bookmark-outline"
                        size={20}
                        color={activeTab === 'collected' ? '#000' : '#999'}
                    />
                    <Text style={[styles.tabText, activeTab === 'collected' && styles.tabTextActive]}>
                        收藏
                    </Text>
                </TouchableOpacity>
            </View>

            {/* 内容区域 */}
            <View style={styles.contentSection}>
                {activeTab === 'notes' && (
                    loading ? (
                        <Text style={styles.emptyText}>加载中...</Text>
                    ) : posts.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="document-text-outline" size={60} color="#ccc" />
                            <Text style={styles.emptyText}>还没有发布笔记</Text>
                            <TouchableOpacity
                                style={styles.createButton}
                                onPress={() => navigation.navigate('CreatePost')}
                            >
                                <Text style={styles.createButtonText}>去发布</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.postsGrid}>
                            <View style={styles.column}>
                                {leftColumn.map(renderPostCard)}
                            </View>
                            <View style={styles.column}>
                                {rightColumn.map(renderPostCard)}
                            </View>
                        </View>
                    )
                )}

                {activeTab === 'liked' && (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="heart-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>暂无点赞内容</Text>
                    </View>
                )}

                {activeTab === 'collected' && (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="bookmark-outline" size={60} color="#ccc" />
                        <Text style={styles.emptyText}>暂无收藏内容</Text>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    headerSection: {
        position: 'relative',
        paddingBottom: 20,
    },
    coverImage: {
        width: '100%',
        height: 200,
        backgroundColor: '#f0f0f0',
    },
    settingsButton: {
        position: 'absolute',
        top: 50,
        right: 16,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userInfo: {
        alignItems: 'center',
        marginTop: -40,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 12,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 3,
        borderColor: '#fff',
    },
    // ⭐ 新增：头像占位符样式
    avatarPlaceholderBg: {
        backgroundColor: '#FF2442',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarPlaceholderText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: 'bold',
    },
    avatarEdit: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#ff2442',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    avatarOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        borderRadius: 40,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    username: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    bio: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginVertical: 8,
        paddingHorizontal: 32,
    },
    userId: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    statsSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 16,
        backgroundColor: '#fff',
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
    },
    statDivider: {
        width: 1,
        height: 24,
        backgroundColor: '#e0e0e0',
    },
    editButton: {
        marginHorizontal: 16,
        marginVertical: 12,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ff2442',
        alignItems: 'center',
    },
    editButtonText: {
        color: '#ff2442',
        fontSize: 14,
        fontWeight: '600',
    },
    tabBar: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        backgroundColor: '#fff',
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        gap: 6,
    },
    tabActive: {
        borderBottomWidth: 2,
        borderBottomColor: '#000',
    },
    tabText: {
        fontSize: 14,
        color: '#999',
    },
    tabTextActive: {
        color: '#000',
        fontWeight: '600',
    },
    contentSection: {
        padding: 10,
        minHeight: 400,
    },
    postsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    column: {
        width: CARD_WIDTH,
    },
    postCard: {
        marginBottom: 10,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: '#f5f5f5',
    },
    postImage: {
        width: '100%',
        height: 200,
    },
    postImagePlaceholder: {
        width: '100%',
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
    },
    postOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 8,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    postTitle: {
        fontSize: 13,
        color: '#fff',
        fontWeight: '500',
        marginBottom: 4,
    },
    postStats: {
        flexDirection: 'row',
    },
    stat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 11,
        color: '#fff',
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 80,
    },
    emptyText: {
        fontSize: 14,
        color: '#999',
        marginTop: 16,
        marginBottom: 24,
    },
    createButton: {
        paddingHorizontal: 32,
        paddingVertical: 10,
        backgroundColor: '#ff2442',
        borderRadius: 20,
    },
    createButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});