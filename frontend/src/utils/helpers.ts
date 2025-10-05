// 格式化日期为相对时间
export const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
};

// 格式化数字（如点赞数）
export const formatNumber = (num: number): string => {
    if (num >= 10000) {
        return (num / 10000).toFixed(1) + 'w';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
};

// 验证邮箱格式
export const validateEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

// 验证密码强度
export const validatePassword = (password: string): {
    isValid: boolean;
    message?: string;
} => {
    if (password.length < 6) {
        return { isValid: false, message: '密码至少需要6个字符' };
    }
    if (password.length > 50) {
        return { isValid: false, message: '密码不能超过50个字符' };
    }
    return { isValid: true };
};

// 截断文本
export const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

// 生成随机占位符头像
export const getPlaceholderAvatar = (seed?: string): string => {
    const color = seed
        ? `${seed.charCodeAt(0) % 256},${seed.charCodeAt(1) % 256},${seed.charCodeAt(2) % 256}`
        : '200,200,200';
    return `https://via.placeholder.com/150/${color.replace(/,/g, '')}/FFFFFF?text=${seed?.[0] || 'U'}`;
};