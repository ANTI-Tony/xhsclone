import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { postService } from '../services/postService';
import { Post, Comment } from '../types';
import { useAuth } from '../contexts/AuthContext';
import CommentItem from '../components/CommentItem';
import LoadingSpinner from '../components/LoadingSpinner';
import { getImageUrl } from '../config';

export default function PostDetailScreen({ route, navigation }: any) {
    const { postId } = route.params;
    const [post, setPost] = useState<Post | null>(null);

    // 隐藏默认导航栏
    React.useLayoutEffect(() => {
        navigation.setOptions({
            headerShown: false,
        });
    }, [navigation]);
    const [comments, setComments] = useState<Comment[]>([]);
    const [commentText, setCommentText] = useState('');
    const [liked, setLiked] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        loadPost();
        loadComments();
    }, []);

    const loadPost = async () => {
        try {
            console.log('📥 开始加载帖子，ID:', postId);
            const data = await postService.getPost(postId);
            console.log('✅ 帖子加载成功:', data);
            setPost(data);

            // 检查点赞状态
            try {
                const isLiked = await postService.getLikeStatus(postId);
                console.log('✅ 点赞状态:', isLiked);
                setLiked(isLiked);
            } catch (likeError: any) {
                console.log('⚠️ 点赞状态检查失败，使用默认值');
                setLiked(false);
            }
        } catch (error: any) {
            console.error('❌ 加载帖子失败');
            Alert.alert('错误', '加载笔记失败');
        }
    };

    const loadComments = async () => {
        try {
            const data = await postService.getComments(postId);
            setComments(data);
        } catch (error) {
            console.error('Failed to load comments:', error);
        }
    };

    const handleLike = async () => {
        const previousLikedState = liked;
        const previousPost = post;

        setLiked(!liked);
        if (post) {
            setPost({
                ...post,
                likeCount: liked ? post.likeCount - 1 : post.likeCount + 1
            });
        }

        try {
            if (previousLikedState) {
                await postService.unlikePost(postId);
            } else {
                await postService.likePost(postId);
            }
        } catch (error: any) {
            setLiked(previousLikedState);
            setPost(previousPost);
            Alert.alert('操作失败', error.response?.data?.message || '请稍后重试');
        }
    };

    const handleComment = async () => {
        if (!commentText.trim()) return;

        setLoading(true);
        try {
            await postService.addComment(postId, commentText);
            setCommentText('');
            loadComments();
            loadPost();
        } catch (error) {
            Alert.alert('错误', '评论失败');
        } finally {
            setLoading(false);
        }
    };

    const isMyPost = () => {
        if (!post || !user) return false;
        return user.id === post.author.id;
    };

    const confirmDelete = () => {
        setShowMenu(false);
        Alert.alert(
            '确认删除',
            '删除后无法恢复，确定要删除这篇笔记吗？',
            [
                { text: '取消', style: 'cancel' },
                {
                    text: '删除',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await postService.deletePost(postId);
                            Alert.alert('成功', '笔记已删除', [
                                { text: '确定', onPress: () => navigation.goBack() }
                            ]);
                        } catch (error: any) {
                            Alert.alert('删除失败', error.response?.data?.message || '请稍后重试');
                        }
                    }
                }
            ]
        );
    };

    if (!post) {
        return <LoadingSpinner message="加载笔记中..." />;
    }

    const imageUri = getImageUrl(post.imageUrl);

    return (
        <View style={styles.container}>
            {/* 自定义顶部导航栏 */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
                    <Ionicons name="chevron-back" size={28} color="#000" />
                </TouchableOpacity>

                <View style={styles.authorHeader}>
                    <Image
                        source={{ uri: post.author.avatarUrl || 'https://via.placeholder.com/32' }}
                        style={styles.headerAvatar}
                    />
                    <Text style={styles.headerAuthorName}>{post.author.username}</Text>
                </View>

                <TouchableOpacity
                    onPress={() => setShowMenu(true)}
                    style={styles.headerButton}
                >
                    <Ionicons name="ellipsis-horizontal" size={24} color="#000" />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={0}
            >
                <ScrollView style={styles.content}>
                    {/* 图片 */}
                    {imageUri && (
                        <Image source={{ uri: imageUri }} style={styles.image} />
                    )}

                    {/* 内容区 */}
                    <View style={styles.postContent}>
                        <Text style={styles.title}>{post.title}</Text>
                        <Text style={styles.contentText}>{post.content}</Text>

                        {/* 发布时间 */}
                        <Text style={styles.date}>
                            {new Date(post.createdAt).toLocaleDateString('zh-CN', {
                                month: '2-digit',
                                day: '2-digit'
                            })}
                        </Text>
                    </View>

                    {/* 评论列表 */}
                    <View style={styles.commentsSection}>
                        <Text style={styles.commentsTitle}>
                            评论 {comments.length > 0 ? comments.length : ''}
                        </Text>
                        {comments.map((comment) => (
                            <CommentItem key={comment.id} comment={comment} />
                        ))}
                        {comments.length === 0 && (
                            <Text style={styles.noComments}>还没有评论，来抢沙发吧~</Text>
                        )}
                    </View>
                </ScrollView>

                {/* 底部互动栏 */}
                <View style={styles.bottomBar}>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="说点什么..."
                            value={commentText}
                            onChangeText={setCommentText}
                        />
                    </View>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
                            <Ionicons
                                name={liked ? 'heart' : 'heart-outline'}
                                size={26}
                                color={liked ? '#ff2442' : '#666'}
                            />
                            <Text style={[styles.actionCount, liked && styles.actionCountActive]}>
                                {post.likeCount || 0}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name="chatbubble-outline" size={24} color="#666" />
                            <Text style={styles.actionCount}>{post.commentCount || 0}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.sendButton}
                            onPress={handleComment}
                            disabled={!commentText.trim() || loading}
                        >
                            <Ionicons name="paper-plane" size={20} color="#666" />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>

            {/* 菜单弹窗 */}
            <Modal
                visible={showMenu}
                transparent
                animationType="fade"
                onRequestClose={() => setShowMenu(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowMenu(false)}
                >
                    <View style={styles.menuContainer}>
                        {isMyPost() ? (
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={confirmDelete}
                            >
                                <Ionicons name="trash-outline" size={20} color="#ff2442" />
                                <Text style={styles.menuTextDanger}>删除笔记</Text>
                            </TouchableOpacity>
                        ) : (
                            <View style={styles.menuItem}>
                                <Text style={styles.menuTextDisabled}>只能删除自己的笔记</Text>
                            </View>
                        )}
                        <TouchableOpacity
                            style={[styles.menuItem, styles.menuItemCancel]}
                            onPress={() => setShowMenu(false)}
                        >
                            <Text style={styles.menuText}>取消</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingTop: 50,
        paddingBottom: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    authorHeader: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 8,
    },
    headerAuthorName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    content: {
        flex: 1,
        backgroundColor: '#fff',
    },
    image: {
        width: '100%',
        height: 400,
        resizeMode: 'cover',
    },
    postContent: {
        padding: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        lineHeight: 26,
    },
    contentText: {
        fontSize: 15,
        lineHeight: 22,
        color: '#666',
        marginBottom: 12,
    },
    date: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
    commentsSection: {
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 100,
    },
    commentsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 16,
    },
    noComments: {
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginTop: 20,
    },
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    inputContainer: {
        flex: 1,
        marginRight: 12,
    },
    input: {
        height: 36,
        backgroundColor: '#f5f5f5',
        borderRadius: 18,
        paddingHorizontal: 16,
        fontSize: 14,
        color: '#333',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    actionButton: {
        alignItems: 'center',
    },
    actionCount: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    actionCountActive: {
        color: '#ff2442',
    },
    sendButton: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    menuContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingBottom: 34,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    menuItemCancel: {
        borderBottomWidth: 0,
        marginTop: 8,
    },
    menuText: {
        fontSize: 16,
        color: '#333',
    },
    menuTextDanger: {
        fontSize: 16,
        color: '#ff2442',
        fontWeight: '500',
    },
    menuTextDisabled: {
        fontSize: 16,
        color: '#999',
    },
});