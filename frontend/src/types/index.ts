// 用户类型
export interface User {
    id: number;
    username: string;
    email: string;
    avatarUrl?: string;
    bio?: string;
    createdAt: string;
}

// 笔记类型
export interface Post {
    id: number;
    title: string;
    content: string;
    imageUrl?: string;
    author: {
        id: number;
        username: string;
        avatarUrl?: string;
    };
    createdAt: string;
    likeCount: number;
    commentCount: number;
    isLiked?: boolean;  // 当前用户是否已点赞
}

// 评论类型
export interface Comment {
    id: number;
    content: string;
    author: {
        id: number;
        username: string;
        avatarUrl?: string;
    };
    createdAt: string;
}

// 认证请求
export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
}

// 认证响应
export interface AuthResponse {
    token: string;
    user: User;
}

// 导航参数类型
export type RootStackParamList = {
    Login: undefined;
    Register: undefined;
    Home: undefined;
    HomeTab: undefined;
    Mall: undefined;
    CreatePostTab: undefined;
    Messages: undefined;
    ProfileTab: undefined;
    PostDetail: { postId: number };
    CreatePost: undefined;
    Profile: { userId?: number } | undefined;
    Search: undefined;
    EditProfile: undefined;
    UserProfile: { userId: number };
    Chat: {
        userId: number;
        username: string;
    };
};