import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Post } from '../types';
import { postService } from '../services/postService';
import PostCard from '../components/PostCard';
import EmptyState from '../components/EmptyState';

export default function SearchScreen({ navigation }: any) {
    const [searchText, setSearchText] = useState('');
    const [results, setResults] = useState<Post[]>([]);
    const [searching, setSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async () => {
        if (!searchText.trim()) return;

        setSearching(true);
        setHasSearched(true);

        try {
            const data = await postService.searchPosts(searchText.trim());
            setResults(data);
        } catch (error) {
            console.error('搜索失败:', error);
            setResults([]);
        } finally {
            setSearching(false);
        }
    };

    const handleClear = () => {
        setSearchText('');
        setResults([]);
        setHasSearched(false);
    };

    return (
        <View style={styles.container}>
            {/* 搜索框 */}
            <View style={styles.searchBar}>
                <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="搜索笔记、用户..."
                    value={searchText}
                    onChangeText={setSearchText}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                    autoFocus
                />
                {searchText.length > 0 && (
                    <TouchableOpacity onPress={handleClear}>
                        <Ionicons name="close-circle" size={20} color="#999" />
                    </TouchableOpacity>
                )}
            </View>

            {/* 搜索按钮 */}
            {searchText.length > 0 && (
                <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                    <Text style={styles.searchButtonText}>搜索</Text>
                </TouchableOpacity>
            )}

            {/* 加载状态 */}
            {searching && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#ff2442" />
                    <Text style={styles.loadingText}>搜索中...</Text>
                </View>
            )}

            {/* 搜索结果 */}
            {!searching && hasSearched && (
                <>
                    {results.length > 0 ? (
                        <>
                            <View style={styles.resultHeader}>
                                <Text style={styles.resultCount}>
                                    找到 {results.length} 条结果
                                </Text>
                            </View>
                            <FlatList
                                data={results}
                                renderItem={({ item }) => (
                                    <PostCard
                                        post={item}
                                        onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
                                    />
                                )}
                                keyExtractor={(item, index) => item.id?.toString() || `search-${index}`}
                                contentContainerStyle={styles.results}
                            />
                        </>
                    ) : (
                        <EmptyState
                            icon="search-outline"
                            title="没有找到结果"
                            message={`没有找到包含 "${searchText}" 的笔记`}
                        />
                    )}
                </>
            )}

            {/* 默认状态 */}
            {!searching && !hasSearched && (
                <View style={styles.placeholder}>
                    <Ionicons name="search-outline" size={60} color="#ccc" />
                    <Text style={styles.placeholderText}>搜索笔记标题或内容</Text>
                    <Text style={styles.placeholderSubtext}>
                        输入关键词后按搜索或回车
                    </Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        margin: 12,
        paddingHorizontal: 12,
        height: 44,
        backgroundColor: '#f5f5f5',
        borderRadius: 22,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
    searchButton: {
        marginHorizontal: 12,
        marginBottom: 12,
        height: 44,
        backgroundColor: '#ff2442',
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 14,
        color: '#999',
    },
    resultHeader: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: '#f5f5f5',
    },
    resultCount: {
        fontSize: 14,
        color: '#666',
    },
    results: {
        padding: 10,
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    placeholderText: {
        fontSize: 16,
        color: '#999',
        marginTop: 12,
    },
    placeholderSubtext: {
        fontSize: 14,
        color: '#ccc',
        marginTop: 8,
        textAlign: 'center',
    },
});