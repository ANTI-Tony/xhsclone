// 导航参数类型定义
export type RootStackParamList = {
    Messages: undefined;
    Chat: {
        userId: number;
        username: string;
    };
    // 添加其他路由...
};

declare global {
    namespace ReactNavigation {
        interface RootParamList extends RootStackParamList {}
    }
}