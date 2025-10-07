import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { ChatProvider } from '../contexts/ChatContext';

// 导入页面
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import PostDetailScreen from '../screens/PostDetailScreen';
import CreatePostScreen from '../screens/CreatePostScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MallScreen from '../screens/MallScreen';
import MessagesScreen from '../screens/MessagesScreen';
import SearchScreen from '../screens/SearchScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import ChatScreen from '../screens/ChatScreen';

import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

// 底部导航组件
function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap;

                    if (route.name === 'HomeTab') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Mall') {
                        iconName = focused ? 'cart' : 'cart-outline';
                    } else if (route.name === 'Messages') {
                        iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
                    } else if (route.name === 'ProfileTab') {
                        iconName = focused ? 'person' : 'person-outline';
                    } else {
                        iconName = 'add';
                    }

                    // 发布按钮特殊样式
                    if (route.name === 'CreatePostTab') {
                        return (
                            <View style={styles.addButton}>
                                <Ionicons name="add" size={32} color="#fff" />
                            </View>
                        );
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#ff2442',
                tabBarInactiveTintColor: '#999',
                tabBarStyle: {
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                },
            })}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeScreen}
                options={({ navigation }) => ({
                    title: '首页',
                    headerTitle: '发现',
                    headerRight: () => (
                        <TouchableOpacity
                            onPress={() => {
                                navigation.getParent()?.navigate('Search');
                            }}
                            style={{ marginRight: 16 }}
                        >
                            <Ionicons name="search" size={24} color="#333" />
                        </TouchableOpacity>
                    ),
                })}
            />
            <Tab.Screen
                name="Mall"
                component={MallScreen}
                options={{
                    title: '商城',
                    headerTitle: '商城',
                }}
            />
            <Tab.Screen
                name="CreatePostTab"
                component={CreatePostScreen}
                options={{
                    title: '',
                    tabBarLabel: () => null,
                    headerShown: false,
                }}
                listeners={({ navigation }) => ({
                    tabPress: (e) => {
                        e.preventDefault();
                        navigation.getParent()?.navigate('CreatePost');
                    },
                })}
            />
            <Tab.Screen
                name="Messages"
                component={MessagesScreen}
                options={{
                    title: '消息',
                    headerShown: false,  // 改为 false，让 MessagesScreen 自己控制头部
                }}
            />
            <Tab.Screen
                name="ProfileTab"
                component={ProfileScreen}
                options={{
                    title: '我',
                    headerTitle: '个人主页',
                }}
            />
        </Tab.Navigator>
    );
}

export default function AppNavigator() {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return null;
    }

    return (
        <NavigationContainer>
            <ChatProvider>
                <Stack.Navigator
                    screenOptions={{
                        headerStyle: {
                            backgroundColor: '#fff',
                        },
                        headerTintColor: '#333',
                        headerTitleStyle: {
                            fontWeight: 'bold',
                        },
                    }}
                >
                    {!isAuthenticated ? (
                        <>
                            <Stack.Screen
                                name="Login"
                                component={LoginScreen}
                                options={{ headerShown: false }}
                            />
                            <Stack.Screen
                                name="Register"
                                component={RegisterScreen}
                                options={{
                                    title: '注册',
                                    headerBackTitle: '返回',
                                }}
                            />
                        </>
                    ) : (
                        <>
                            <Stack.Screen
                                name="Home"
                                component={MainTabs}
                                options={{ headerShown: false }}
                            />
                            <Stack.Screen
                                name="PostDetail"
                                component={PostDetailScreen}
                                options={{
                                    title: '笔记详情',
                                    headerBackTitle: '返回',
                                }}
                            />
                            <Stack.Screen
                                name="CreatePost"
                                component={CreatePostScreen}
                                options={{
                                    title: '发布笔记',
                                    headerBackTitle: '取消',
                                }}
                            />
                            <Stack.Screen
                                name="Search"
                                component={SearchScreen}
                                options={{
                                    title: '搜索',
                                    headerBackTitle: '返回',
                                }}
                            />
                            <Stack.Screen
                                name="EditProfile"
                                component={EditProfileScreen}
                                options={{ headerShown: false }}
                            />
                            {/* 新增：用户主页 */}
                            <Stack.Screen
                                name="UserProfile"
                                component={UserProfileScreen}
                                options={{ headerShown: false }}
                            />
                            {/* 新增：聊天详情页 */}
                            <Stack.Screen
                                name="Chat"
                                component={ChatScreen}
                                options={{
                                    headerBackTitle: '返回',
                                }}
                            />
                        </>
                    )}
                </Stack.Navigator>
            </ChatProvider>  {/* 结束包裹 */}
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    addButton: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#ff2442',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
});