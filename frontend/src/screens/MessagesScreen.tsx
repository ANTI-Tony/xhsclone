import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function MessagesScreen() {
    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Ionicons name="chatbubbles-outline" size={80} color="#ccc" />
                <Text style={styles.title}>消息</Text>
                <Text style={styles.subtitle}>功能开发中...</Text>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 16,
        color: '#333',
    },
    subtitle: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
    },
});