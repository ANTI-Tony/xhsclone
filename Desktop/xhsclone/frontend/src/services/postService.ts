import api from './api';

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
}

export interface CreatePostRequest {
    title: string;
    content: string;
    image?: any; // File object
}

export const postService = {
    // 获取所有笔记
    async getAllPosts(): Promise<Post[]> {
        const response = await api.get('/posts');
        return response.data;
    },

    // 搜索笔记
    async searchPosts(keyword: string): Promise<Post[]> {
        const response = await api.get('/posts/search', {
            params: { q: keyword }
        });
        return response.data;
    },

    // 获取单个笔记
    async getPost(id: number): Promise<Post> {
        const response = await api.get(`/posts/${id}`);
        return response.data;
    },

    // 创建笔记
    async createPost(data: CreatePostRequest): Promise<Post> {
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('content', data.content);

        if (data.image) {
            formData.append('image', {
                uri: data.image.uri,
                type: 'image/jpeg',
                name: 'photo.jpg',
            } as any);
        }

        const response = await api.post('/posts', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    async deletePost(postId: number): Promise<void> {
        await api.delete(`/posts/${postId}`);
    },

    // 点赞
    async likePost(postId: number): Promise<void> {
        await api.post(`/posts/${postId}/like`);
    },

    // 取消点赞
    async unlikePost(postId: number): Promise<void> {
        await api.delete(`/posts/${postId}/like`);
    },

    // 获取评论
    async getComments(postId: number) {
        const response = await api.get(`/posts/${postId}/comments`);
        return response.data;
    },

    async getLikeStatus(postId: number): Promise<boolean> {
        const response = await api.get(`/posts/${postId}/like/status`);
        return response.data.liked;
    },

    // 添加评论
    async addComment(postId: number, content: string) {
        const response = await api.post(`/posts/${postId}/comments`, { content });
        return response.data;
    },
};