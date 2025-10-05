import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    StyleSheet,
    RefreshControl,
} from 'react-native';
import { postService, Post } from '../services/postService';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }: any) {
    const [posts, setPosts] = useState<Post[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadPosts = async () => {
        try {
            const data = await postService.getAllPosts();
            setPosts(data);
        } catch (error) {
            console.error('Failed to load posts:', error);
        }
    };

    useEffect(() => {
        loadPosts();
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadPosts();
        setRefreshing(false);
    };

    const renderPost = ({ item }: { item: Post }) => (
        <TouchableOpacity
            style={styles.postCard}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
        >
            {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
            )}
            <View style={styles.postContent}>
                <Text style={styles.postTitle}>{item.title}</Text>
                <Text style={styles.postText} numberOfLines={2}>
                    {item.content}
                </Text>
                <View style={styles.postFooter}>
                    <View style={styles.authorInfo}>
                        <Image
                            source={{ uri: item.author.avatarUrl || 'https://via.placeholder.com/30' }}
                            style={styles.avatar}
                        />
                        <Text style={styles.authorName}>{item.author.username}</Text>
                    </View>
                    <View style={styles.stats}>
                        <Ionicons name="heart-outline" size={16} color="#666" />
                        <Text style={styles.statText}>{item.likeCount}</Text>
                        <Ionicons name="chatbubble-outline" size={16} color="#666" />
                        <Text style={styles.statText}>{item.commentCount}</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={posts}
                renderItem={renderPost}
                keyExtractor={(item) => item.id.toString()}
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
    postCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: 200,
        resizeMode: 'cover',
    },
    postContent: {
        padding: 12,
    },
    postTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    postText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 12,
    },
    postFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    authorInfo: {
        flexDirection: 'row',
        alignItems: 'center',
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
    },
    stats: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: '#666',
        marginRight: 8,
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