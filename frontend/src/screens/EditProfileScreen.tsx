import React, { useState } from 'react';
import {
    View,
    Text,
    Image,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/userService';

export default function EditProfileScreen({ navigation }: any) {
    const { user, refreshUser } = useAuth();
    const [username, setUsername] = useState(user?.username || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [avatarUri, setAvatarUri] = useState(user?.avatarUrl || '');
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);

    const handlePickAvatar = async () => {
        try {
            console.log('📸 Opening image picker...');

            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('提示', '需要相册权限才能上传头像');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'images' as any,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            console.log('📸 Image picker result:', result);

            if (!result.canceled && result.assets[0]) {
                setUploading(true);

                try {
                    console.log('📤 Uploading avatar:', result.assets[0].uri);
                    const updatedUser = await userService.updateAvatar(result.assets[0].uri);

                    console.log('✅ Avatar uploaded:', updatedUser);
                    setAvatarUri(updatedUser.avatarUrl || '');

                    if (refreshUser) {
                        await refreshUser();
                    }

                    Alert.alert('成功', '头像更新成功');
                } catch (error: any) {
                    console.error('❌ Avatar upload failed:', error);
                    console.error('❌ Error response:', error.response?.data);
                    Alert.alert('失败', error.response?.data?.message || '头像上传失败');
                } finally {
                    setUploading(false);
                }
            }
        } catch (error) {
            console.error('❌ Error picking image:', error);
            Alert.alert('错误', '选择图片失败');
            setUploading(false);
        }
    };

    const handleSave = async () => {
        if (!username.trim()) {
            Alert.alert('提示', '用户名不能为空');
            return;
        }

        setSaving(true);
        try {
            console.log('💾 Saving profile:', { username, bio });
            await userService.updateProfile(username.trim(), bio.trim());

            if (refreshUser) {
                await refreshUser();
            }

            Alert.alert('成功', '资料更新成功', [
                { text: '确定', onPress: () => navigation.goBack() }
            ]);
        } catch (error: any) {
            console.error('❌ Profile update failed:', error);
            Alert.alert('失败', error.response?.data?.message || '保存失败');
        } finally {
            setSaving(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.cancelText}>取消</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>编辑资料</Text>
                <TouchableOpacity onPress={handleSave} disabled={saving}>
                    {saving ? (
                        <ActivityIndicator size="small" color="#ff2442" />
                    ) : (
                        <Text style={styles.saveText}>保存</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>
                {/* 头像 */}
                <View style={styles.section}>
                    <Text style={styles.label}>头像</Text>
                    <TouchableOpacity
                        style={styles.avatarContainer}
                        onPress={handlePickAvatar}
                        disabled={uploading}
                    >
                        {/* ⭐ 头像：空时显示占位符 */}
                        {avatarUri && avatarUri.trim() !== '' ? (
                            <Image
                                source={{ uri: avatarUri }}
                                style={styles.avatar}
                            />
                        ) : (
                            <View style={[styles.avatar, styles.avatarPlaceholder]}>
                                <Text style={styles.avatarPlaceholderText}>
                                    {username?.[0]?.toUpperCase() || '?'}
                                </Text>
                            </View>
                        )}

                        {uploading ? (
                            <View style={styles.avatarOverlay}>
                                <ActivityIndicator color="#fff" />
                            </View>
                        ) : (
                            <View style={styles.avatarEdit}>
                                <Ionicons name="camera" size={20} color="#fff" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.hint}>点击更换头像</Text>
                </View>

                {/* 用户名 */}
                <View style={styles.section}>
                    <Text style={styles.label}>用户名</Text>
                    <TextInput
                        style={styles.input}
                        value={username}
                        onChangeText={setUsername}
                        placeholder="输入用户名"
                        maxLength={20}
                    />
                    <Text style={styles.hint}>{username.length}/20</Text>
                </View>

                {/* 个人简介 */}
                <View style={styles.section}>
                    <Text style={styles.label}>个人简介</Text>
                    <TextInput
                        style={[styles.input, styles.bioInput]}
                        value={bio}
                        onChangeText={setBio}
                        placeholder="介绍一下自己吧~"
                        multiline
                        maxLength={100}
                        textAlignVertical="top"
                    />
                    <Text style={styles.hint}>{bio.length}/100</Text>
                </View>

                {/* 邮箱（只读） */}
                <View style={styles.section}>
                    <Text style={styles.label}>邮箱</Text>
                    <View style={styles.readOnlyField}>
                        <Text style={styles.readOnlyText}>{user?.email}</Text>
                        <Text style={styles.readOnlyHint}>不可修改</Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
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
        paddingHorizontal: 16,
        paddingTop: 50,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: '#333',
    },
    cancelText: {
        fontSize: 16,
        color: '#666',
    },
    saveText: {
        fontSize: 16,
        color: '#ff2442',
        fontWeight: '600',
    },
    content: {
        flex: 1,
    },
    section: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 12,
    },
    avatarContainer: {
        alignSelf: 'center',
        position: 'relative',
        marginVertical: 12,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    // ⭐ 新增：头像占位符样式
    avatarPlaceholder: {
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
        width: 32,
        height: 32,
        borderRadius: 16,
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
    input: {
        fontSize: 15,
        color: '#333',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: '#fafafa',
    },
    bioInput: {
        height: 100,
        paddingTop: 10,
    },
    hint: {
        fontSize: 12,
        color: '#999',
        marginTop: 8,
        textAlign: 'right',
    },
    readOnlyField: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
    },
    readOnlyText: {
        fontSize: 15,
        color: '#666',
    },
    readOnlyHint: {
        fontSize: 12,
        color: '#999',
    },
});