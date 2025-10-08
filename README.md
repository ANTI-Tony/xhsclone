# 小红书克隆项目 (XHS Clone)

一个功能完整的小红书克隆应用，包含内容发布、社交互动、实时聊天等核心功能。

## 🎯 项目简介

本项目采用前后端分离架构，使用现代化技术栈实现：
- 📱 **前端**：React Native + Expo
- 🔧 **后端**：Spring Boot (Java17) + Go (聊天服务)
- 💾 **数据库**：PostgreSQL
- 📦 **对象存储**：MinIO
- 🔀 **反向代理**：Nginx

## 📋 功能特性

### ✅ 已实现功能
- 🔐 用户注册/登录（JWT 认证）
- 📝 内容发布（图文笔记）
- 👍 点赞/收藏
- 💬 评论
- 👤 个人主页
- 🔍 搜索
- 🛍️ 商城（占位）
- 💌 实时聊天（WebSocket）
    - 消息列表
    - 聊天界面
    - 实时消息推送
    - 离线消息

### 🚧 待完善功能
- 从用户主页发起聊天
- 关注/粉丝功能
- 消息通知红点
- 图片上传优化
- 用户资料编辑

## 🏗️ 项目结构

```
xhsclone/
├── backend/                    # Spring Boot 后端
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/xhs/
│   │       │       ├── controller/    # API 控制器
│   │       │       ├── service/       # 业务逻辑
│   │       │       ├── model/         # 数据模型
│   │       │       └── repository/    # 数据访问层
│   │       └── resources/
│   │           └── application.properties
│   ├── Dockerfile
│   └── build.gradle
│
├── chat-service/              # Go 聊天服务
│   ├── main.go
│   ├── config/
│   │   └── config.go
│   ├── db/
│   │   └── db.go
│   ├── handlers/
│   │   ├── hub.go           # WebSocket 中心
│   │   ├── client.go        # 客户端管理
│   │   ├── websocket.go     # WebSocket 处理
│   │   └── http.go          # HTTP API
│   ├── models/
│   │   └── message.go
│   ├── middleware/
│   │   └── auth.go
│   ├── Dockerfile
│   ├── go.mod
│   └── go.sum
│
├── frontend/                  # React Native 前端
│   ├── src/
│   │   ├── screens/          # 页面组件
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── MessagesScreen.tsx
│   │   │   └── ChatScreen.tsx
│   │   ├── services/         # API 服务
│   │   │   ├── api.ts
│   │   │   ├── chatService.ts
│   │   │   └── ConversationService.ts
│   │   ├── contexts/         # React Context
│   │   │   ├── AuthContext.tsx
│   │   │   └── ChatContext.tsx
│   │   ├── navigation/
│   │   │   └── AppNavigator.tsx
│   │   └── components/       # 通用组件
│   ├── package.json
│   └── app.json
│
├── docker-compose.yml        # Docker 编排配置
├── nginx.conf               # Nginx 配置
└── README.md               # 本文件
```

## 🚀 快速开始

### 前置要求

- Docker & Docker Compose
- Node.js 16+
- Expo CLI
- iOS 模拟器或 Android 设备

### 1. 克隆项目

```bash
git clone https://github.com/ANTI-Tony/xhsclone.git
cd xhsclone
```

### 2. 启动后端服务

```bash
# 启动所有后端服务（PostgreSQL, MinIO, Spring Boot, Go Chat, Nginx）
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

**服务端口：**
- Nginx: `http://localhost:80` (统一入口)
- Spring Boot: `http://localhost:8080`
- Go Chat: `http://localhost:8081`
- PostgreSQL: `localhost:5432`
- MinIO: `http://localhost:9000` (API), `http://localhost:9001` (Console)

### 3. 启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm start

# 在手机上打开 Expo Go 应用扫描二维码
```

### 4. 配置前端连接

如果在真机测试，需要修改 API 地址为局域网 IP：

**frontend/src/services/api.ts:**
```typescript
const BASE_URL = 'http://192.168.0.250';  // 改为你的 IP
```

**frontend/src/services/ConversationService.ts:**
```typescript
const API_URL = 'http://192.168.0.250/chat';
```

**frontend/src/services/chatService.ts:**
```typescript
this.ws = new WebSocket(`ws://192.168.0.250/ws?token=...`);
```

## 🧪 测试聊天功能

### 方式一：创建测试数据

```bash
# 连接数据库
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# 查看用户
SELECT id, username, email FROM users;

# 插入测试消息（假设用户ID为1和2）
INSERT INTO messages (sender_id, receiver_id, content) VALUES 
(1, 2, '你好！'),
(2, 1, '你好呀！');

# 退出
\q
```

### 方式二：完整测试流程

1. 注册两个测试账号
2. 在两台设备登录不同账号
3. 点击"消息" Tab
4. 查看会话列表
5. 发送消息测试实时推送

## 📊 数据库表结构

### users (用户表)
- id, username, email, password_hash, avatar_url, bio, created_at

### posts (帖子表)
- id, title, content, image_url, author_id, created_at

### comments (评论表)
- id, post_id, author_id, content, created_at

### likes (点赞表)
- id, post_id, user_id, created_at

### messages (消息表)
- id, sender_id, receiver_id, content, created_at, read

## 🔧 常用命令

### Docker 操作

```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down

# 重新构建并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f [service-name]

# 查看服务状态
docker-compose ps

# 清理所有数据（谨慎使用）
docker-compose down -v
```

### 数据库操作

```bash
# 连接数据库
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# 查看所有表
\dt

# 查看表结构
\d table_name

# 查看数据
SELECT * FROM users;
SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;

# 退出
\q
```

### 前端操作

```bash
cd frontend

# 安装依赖
npm install

# 启动
npm start

# 清除缓存
npm start -- --clear

# 重置 Metro Bundler
npm start -- --reset-cache
```

## 🌐 API 接口文档

### Spring Boot APIs (8080)

**认证**
- POST `/api/auth/register` - 注册
- POST `/api/auth/login` - 登录
- GET `/api/auth/me` - 获取当前用户

**帖子**
- GET `/api/posts` - 获取帖子列表
- POST `/api/posts` - 创建帖子
- GET `/api/posts/{id}` - 获取帖子详情
- POST `/api/posts/{id}/like` - 点赞

**评论**
- GET `/api/posts/{id}/comments` - 获取评论
- POST `/api/posts/{id}/comments` - 发表评论

### Go Chat APIs (8081)

**HTTP**
- GET `/api/conversations` - 获取会话列表
- GET `/api/messages?userId={id}` - 获取聊天记录

**WebSocket**
- WS `/ws?token={jwt}` - WebSocket 连接

**消息格式：**
```json
{
  "type": "message",
  "to": 2,
  "content": "Hello"
}
```

## 🏗️ 架构说明

### 系统架构

```
┌─────────────┐
│ React Native│
│  Frontend   │
└──────┬──────┘
       │
┌──────▼──────┐
│   Nginx:80  │
└──────┬──────┘
       │
   ┌───┴────┐
   │        │
┌──▼───┐ ┌─▼────┐
│Spring│ │ Go   │
│Boot  │ │ Chat │
│:8080 │ │:8081 │
└──┬───┘ └──┬───┘
   │        │
   └────┬───┘
        │
   ┌────▼─────┐
   │PostgreSQL│
   │  :5432   │
   └──────────┘
```

### 聊天架构

```
Client A ─┐
          ├─→ Go WebSocket Hub ─→ PostgreSQL
Client B ─┘
```

**特点：**
- 实时双向通信
- 自动重连机制
- 离线消息存储
- JWT 认证保护

## 🔐 环境变量

### Spring Boot (.env or docker-compose.yml)

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/xhsdb
SPRING_DATASOURCE_USERNAME=xhsuser
SPRING_DATASOURCE_PASSWORD=xhspass123
JWT_SECRET=xhs-clone-super-secret-key-2024
MINIO_ENDPOINT=http://minio:9000
```

### Go Chat Service

```env
PORT=8081
DB_HOST=postgres
DB_PORT=5432
DB_USER=xhsuser
DB_PASSWORD=xhspass123
DB_NAME=xhsdb
JWT_SECRET=xhs-clone-super-secret-key-2024
```

## 🐛 故障排查

### 后端无法启动

```bash
# 查看日志
docker-compose logs backend
docker-compose logs chat-service

# 检查端口占用
lsof -i :8080
lsof -i :8081

# 重启服务
docker-compose restart backend
```

### 前端连接失败

1. 检查 IP 地址是否正确
2. 确保手机和电脑在同一网络
3. 检查防火墙设置
4. 查看前端日志

### WebSocket 连接失败

```bash
# 测试 WebSocket
wscat -c "ws://192.168.0.250/ws?token=YOUR_TOKEN"

# 查看 Go 服务日志
docker-compose logs -f chat-service
```

### 数据库问题

```bash
# 检查数据库连接
docker exec -it xhs-postgres pg_isready -U xhsuser

# 查看表结构
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb -c "\dt"

# 重置数据库（谨慎使用）
docker-compose down -v
docker-compose up -d
```

## 📝 开发日志

- [x] 用户认证系统
- [x] 内容发布功能
- [x] 社交互动（点赞/评论）
- [x] Go 聊天服务集成
- [x] WebSocket 实时通信
- [x] Docker 容器化部署
- [x] Nginx 反向代理
- [ ] 从用户主页发起聊天
- [ ] 关注功能
- [ ] 消息通知

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 👥 联系方式

- Email: ts2015656@gmail.com
- GitHub: ANTI-Tony

---

现在让我们继续实现**从用户主页发起聊天**功能！准备好了吗？