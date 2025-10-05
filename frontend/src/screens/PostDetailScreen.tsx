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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { postService } from '../services/postService';
import { Post, Comment } from '../types';
import { useAuth } from '../contexts/AuthContext';
import CommentItem from '../components/CommentItem';
import LoadingSpinner from '../components/LoadingSpinner';

export default function PostDetailScreen({ route, navigation }: any) {
    const { postId } = route.params;
    const [post, setPost] = useState<Post | null>(null);
    const [comments, setComments] = useState<Comment[]>([]);
    const [commentText, setCommentText] = useState('');
    const [liked, setLiked] = useState(false);
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        loadPost();
        loadComments();
    }, []);

    const loadPost = async () => {
        try {
            const data = await postService.getPost(postId);
            setPost(data);
            // 暂时默认为未点赞，后续可以从后端获取
            setLiked(false);
        } catch (error) {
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
        try {
            if (liked) {
                await postService.unlikePost(postId);
            } else {
                await postService.likePost(postId);
            }
            setLiked(!liked);
            // 重新加载笔记以更新点赞数
            loadPost();
        } catch (error) {
            Alert.alert('错误', '操作失败');
        }
    };

    const handleComment = async () => {
        if (!commentText.trim()) {
            return;
        }

        setLoading(true);
        try {
            await postService.addComment(postId, commentText);
            setCommentText('');
            loadComments();
            loadPost(); // 更新评论数
        } catch (error) {
            Alert.alert('错误', '评论失败');
        } finally {
            setLoading(false);
        }
    };

    if (!post) {
        return (
            <View style={styles.container}>
                <Text>加载中...</Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={90}
        >
            <ScrollView style={styles.content}>
                {/* 笔记内容 */}
                {post.imageUrl && (
                    <Image source={{ uri: post.imageUrl }} style={styles.image} />
                )}

                <View style={styles.postContent}>
                    <Text style={styles.title}>{post.title}</Text>
                    <Text style={styles.contentText}>{post.content}</Text>

                    {/* 作者信息 */}
                    <View style={styles.authorSection}>
                        <Image
                            source={{ uri: post.author.avatarUrl || 'https://via.placeholder.com/40' }}
                            style={styles.avatar}
                        />
                        <View style={styles.authorInfo}>
                            <Text style={styles.authorName}>{post.author.username}</Text>
                            <Text style={styles.date}>
                                {new Date(post.createdAt).toLocaleDateString('zh-CN')}
                            </Text>
                        </View>
                    </View>

                    {/* 互动按钮 */}
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleLike}>
                            <Ionicons
                                name={liked ? 'heart' : 'heart-outline'}
                                size={24}
                                color={liked ? '#ff2442' : '#666'}
                            />
                            <Text style={[styles.actionText, liked && styles.actionTextActive]}>
                                {post.likeCount}
                            </Text>
                        </TouchableOpacity>

                        <View style={styles.actionButton}>
                            <Ionicons name="chatbubble-outline" size={24} color="#666" />
                            <Text style={styles.actionText}>{post.commentCount}</Text>
                        </View>
                    </View>

                    {/* 评论列表 */}
                    <View style={styles.commentsSection}>
                        <Text style={styles.commentsTitle}>评论 ({comments.length})</Text>
                        {comments.map((comment) => (
                            <View key={comment.id} style={styles.commentItem}>
                                <Image
                                    source={{ uri: comment.author.avatarUrl || 'https://via.placeholder.com/32' }}
                                    style={styles.commentAvatar}
                                />
                                <View style={styles.commentContent}>
                                    <Text style={styles.commentAuthor}>{comment.author.username}</Text>
                                    <Text style={styles.commentText}>{comment.content}</Text>
                                    <Text style={styles.commentDate}>
                                        {new Date(comment.createdAt).toLocaleDateString('zh-CN')}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* 评论输入框 */}
            <View style={styles.commentInput}>
                <TextInput
                    style={styles.input}
                    placeholder="写下你的评论..."
                    value={commentText}
                    onChangeText={setCommentText}
                    multiline
                />
                <TouchableOpacity
                    style={[styles.sendButton, !commentText.trim() && styles.sendButtonDisabled]}
                    onPress={handleComment}
                    disabled={!commentText.trim() || loading}
                >
                    <Ionicons name="send" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
    },
    image: {
        width: '100%',
        height: 300,
        resizeMode: 'cover',
    },
    postContent: {
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    contentText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
        marginBottom: 20,
    },
    authorSection: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#e0e0e0',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    authorInfo: {
        flex: 1,
    },
    authorName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 2,
    },
    date: {
        fontSize: 12,
        color: '#999',
    },
    actions: {
        flexDirection: 'row',
        paddingVertical: 16,
        gap: 24,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    actionText: {
        fontSize: 14,
        color: '#666',
    },
    actionTextActive: {
        color: '#ff2442',
    },
    commentsSection: {
        marginTop: 16,
    },
    commentsTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
    },
    commentItem: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    commentAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 12,
    },
    commentContent: {
        flex: 1,
    },
    commentAuthor: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    commentText: {
        fontSize: 14,
        color: '#333',
        marginBottom: 4,
    },
    commentDate: {
        fontSize: 12,
        color: '#999',
    },
    commentInput: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderTopWidth: 1,
        borderColor: '#e0e0e0',
        backgroundColor: '#fff',
    },
    input: {
        flex: 1,
        height: 40,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 20,
        paddingHorizontal: 16,
        marginRight: 8,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#ff2442',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
});