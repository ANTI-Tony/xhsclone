import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NetworkErrorProps {
    onRetry: () => void;
    message?: string;
}

export default function NetworkError({ onRetry, message }: NetworkErrorProps) {
    return (
        <View style={styles.container}>
            <Ionicons name="cloud-offline-outline" size={60} color="#999" />
            <Text style={styles.title}>网络连接失败</Text>
            <Text style={styles.message}>
                {message || '无法连接到服务器，请检查网络设置'}
            </Text>
            <TouchableOpacity style={styles.button} onPress={onRetry}>
                <Ionicons name="refresh" size={20} color="#fff" />
                <Text style={styles.buttonText}>重试</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#fff',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
        color: '#333',
    },
    message: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#ff2442',
        borderRadius: 24,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});