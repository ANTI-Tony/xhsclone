import api from './api';

export interface User {
    id: number;
    username: string;
    email: string;
    avatarUrl?: string;
    bio?: string;
    createdAt: string;
}

export const userService = {
    // 获取当前用户信息
    async getCurrentUser(): Promise<User> {
        const response = await api.get('/users/me');
        return response.data;
    },

    // 更新头像
    async updateAvatar(imageUri: string): Promise<User> {
        const formData = new FormData();

        formData.append('avatar', {
            uri: imageUri,
            type: 'image/jpeg',
            name: 'avatar.jpg',
        } as any);

        const response = await api.post('/users/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // 更新个人资料
    async updateProfile(username?: string, bio?: string): Promise<User> {
        const formData = new FormData();

        if (username) {
            formData.append('username', username);
        }
        if (bio !== undefined) {
            formData.append('bio', bio);
        }

        const response = await api.put('/users/profile', formData);
        return response.data;
    },
};