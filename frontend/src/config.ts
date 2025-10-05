export const API_CONFIG = {
    // Spring Boot 后端地址
    BACKEND_URL: 'http://192.168.0.250:8080',

    // MinIO 对象存储地址
    MINIO_URL: 'http://192.168.0.250:9000',

    // MinIO Bucket 名称
    MINIO_BUCKET: 'xhs-images',
};

// 辅助函数：获取完整的图片 URL
export const getImageUrl = (imagePath: string | undefined): string | null => {
    if (!imagePath) {
        console.log('⚠️ No image path provided');
        return null;
    }

    console.log('🔍 Processing image path:', imagePath);

    // 如果已经是完整 URL，直接返回
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        console.log('✅ Already full URL:', imagePath);
        return imagePath;
    }

    let finalUrl: string;

    // 拼接 MinIO URL
    // 情况1: 后端返回 "xhs-images/filename.jpg"
    if (imagePath.includes(API_CONFIG.MINIO_BUCKET)) {
        finalUrl = `${API_CONFIG.MINIO_URL}/${imagePath}`;
    }
    // 情况2: 后端只返回 "filename.jpg"
    else {
        finalUrl = `${API_CONFIG.MINIO_URL}/${API_CONFIG.MINIO_BUCKET}/${imagePath}`;
    }

    console.log('🔗 Final image URL:', finalUrl);
    return finalUrl;
};

export default API_CONFIG;