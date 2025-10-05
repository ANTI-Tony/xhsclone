import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    StyleSheet,
    Alert,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { postService } from '../services/postService';

export default function CreatePostScreen({ navigation }: any) {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [image, setImage] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const pickImage = async () => {
        // 请求权限
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('需要权限', '请允许访问相册以选择图片');
            return;
        }

        // 选择图片
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const takePhoto = async () => {
        // 请求权限
        const { status } = await ImagePicker.requestCameraPermissionsAsync();

        if (status !== 'granted') {
            Alert.alert('需要权限', '请允许访问相机以拍照');
            return;
        }

        // 拍照
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setImage(result.assets[0]);
        }
    };

    const handleSubmit = async () => {
        if (!title.trim()) {
            Alert.alert('错误', '请输入标题');
            return;
        }

        if (!content.trim()) {
            Alert.alert('错误', '请输入内容');
            return;
        }

        setLoading(true);
        try {
            await postService.createPost({
                title: title.trim(),
                content: content.trim(),
                image: image,
            });

            Alert.alert('成功', '笔记发布成功', [
                {
                    text: '确定',
                    onPress: () => {
                        // 返回首页并刷新
                        navigation.navigate('Home');
                    },
                },
            ]);
        } catch (error: any) {
            Alert.alert('发布失败', error.response?.data?.message || '请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.label}>标题</Text>
                    <TextInput
                        style={styles.titleInput}
                        placeholder="给你的笔记起个标题..."
                        value={title}
                        onChangeText={setTitle}
                        maxLength={100}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.label}>内容</Text>
                    <TextInput
                        style={styles.contentInput}
                        placeholder="分享你的想法..."
                        value={content}
                        onChangeText={setContent}
                        multiline
                        numberOfLines={6}
                        textAlignVertical="top"
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.label}>图片（可选）</Text>

                    {image ? (
                        <View style={styles.imageContainer}>
                            <Image source={{ uri: image.uri }} style={styles.image} />
                            <TouchableOpacity
                                style={styles.removeButton}
                                onPress={() => setImage(null)}
                            >
                                <Ionicons name="close-circle" size={28} color="#ff2442" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.imageButtons}>
                            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                                <Ionicons name="images-outline" size={32} color="#666" />
                                <Text style={styles.imageButtonText}>选择图片</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                                <Ionicons name="camera-outline" size={32} color="#666" />
                                <Text style={styles.imageButtonText}>拍照</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.cancelButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.cancelButtonText}>取消</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.publishButton, loading && styles.publishButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.publishButtonText}>发布</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    section: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
        color: '#333',
    },
    titleInput: {
        height: 50,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    contentInput: {
        height: 150,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    imageButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    imageButton: {
        flex: 1,
        height: 120,
        borderWidth: 2,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    imageButtonText: {
        marginTop: 8,
        fontSize: 14,
        color: '#666',
    },
    imageContainer: {
        position: 'relative',
    },
    image: {
        width: '100%',
        height: 250,
        borderRadius: 8,
        resizeMode: 'cover',
    },
    removeButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#fff',
        borderRadius: 14,
    },
    footer: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderColor: '#e0e0e0',
        gap: 12,
    },
    cancelButton: {
        flex: 1,
        height: 50,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#666',
    },
    publishButton: {
        flex: 1,
        height: 50,
        backgroundColor: '#ff2442',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    publishButtonDisabled: {
        opacity: 0.6,
    },
    publishButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});