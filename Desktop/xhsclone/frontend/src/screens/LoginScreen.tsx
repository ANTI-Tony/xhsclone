import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function LoginScreen({ navigation }: any) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('错误', '请填写所有字段');
            return;
        }

        setLoading(true);
        try {
            await login({ email, password });
            // 登录成功后，AuthContext 会自动更新，导航由 AppNavigator 处理
        } catch (error: any) {
            Alert.alert('登录失败', error.response?.data?.message || '请检查邮箱和密码');
        } finally {
            setLoading(false);
        }
    };

    // 快捷测试登录
    const handleTestLogin = async () => {
        setEmail('test@example.com');
        setPassword('123456');

        // 自动登录
        setLoading(true);
        try {
            await login({ email: 'test@example.com', password: '123456' });
        } catch (error: any) {
            Alert.alert('登录失败', error.response?.data?.message || '请先注册测试账号');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <View style={styles.content}>
                <Text style={styles.title}>欢迎回来</Text>
                <Text style={styles.subtitle}>登录到小红书</Text>

                <TextInput
                    style={styles.input}
                    placeholder="邮箱"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <TextInput
                    style={styles.input}
                    placeholder="密码"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoCapitalize="none"
                />

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? '登录中...' : '登录'}
                    </Text>
                </TouchableOpacity>

                {/* 快捷测试登录按钮 */}
                <TouchableOpacity
                    style={styles.testButton}
                    onPress={handleTestLogin}
                    disabled={loading}
                >
                    <Text style={styles.testButtonText}>
                        使用测试账号登录 (test@example.com)
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.linkButton}
                    onPress={() => navigation.navigate('Register')}
                >
                    <Text style={styles.linkText}>
                        还没有账号？<Text style={styles.linkTextBold}>立即注册</Text>
                    </Text>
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
        padding: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 40,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderRadius: 8,
        paddingHorizontal: 16,
        fontSize: 16,
        marginBottom: 16,
        backgroundColor: '#f9f9f9',
    },
    button: {
        height: 50,
        backgroundColor: '#ff2442',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    testButton: {
        height: 44,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ff2442',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 12,
    },
    testButtonText: {
        color: '#ff2442',
        fontSize: 14,
        fontWeight: '500',
    },
    linkButton: {
        marginTop: 24,
        alignItems: 'center',
    },
    linkText: {
        fontSize: 14,
        color: '#666',
    },
    linkTextBold: {
        color: '#ff2442',
        fontWeight: '600',
    },
});