# 小红书克隆项目 (XHS Clone)

一个功能完整的小红书克隆应用，包含内容发布、社交互动、实时聊天等核心功能。

## 🎯 项目简介

本项目采用前后端分离架构，使用现代化技术栈实现：
- 📱 **前端**：React Native + Expo
- 🔧 **后端**：Spring Boot (Java) + Go (聊天服务)
- 💾 **数据库**：PostgreSQL
- 📦 **对象存储**：MinIO
- 🔀 **反向代理**：Nginx

## 📋 功能特性

### ✅ 已实现功能
- 🔐 **用户系统**
    - 用户注册/登录（JWT 认证）
    - 个人资料编辑
    - 头像上传
    - 关注/取消关注

- 📝 **内容功能**
    - 图文笔记发布
    - 笔记详情查看
    - 图片上传（MinIO）
    - 点赞/收藏
    - 评论系统

- 💬 **聊天系统**
    - 实时聊天（WebSocket）
    - 消息列表
    - 聊天界面
    - 实时消息推送
    - 离线消息
    - 头像显示

- 🔍 **其他功能**
    - 首页瀑布流
    - 搜索功能
    - 商城占位
    - 个人主页
    - 关注/粉丝统计

### 🚧 待完善功能
- 从用户主页发起聊天
- 消息通知红点
- 图片多图上传
- 视频笔记
- 话题标签
- 搜索优化

## 🏗️ 项目结构

```
xhsclone/
├── backend/                    # Spring Boot 后端
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/xhsclone/
│   │       │       ├── controller/    # API 控制器
│   │       │       │   ├── AuthController.java
│   │       │       │   ├── PostController.java
│   │       │       │   └── UserController.java
│   │       │       ├── service/       # 业务逻辑
│   │       │       │   ├── AuthService.java
│   │       │       │   ├── UserService.java
│   │       │       │   ├── FollowService.java
│   │       │       │   ├── StorageService.java
│   │       │       │   └── MinioService.java
│   │       │       ├── model/         # 数据模型
│   │       │       │   ├── User.java
│   │       │       │   ├── Post.java
│   │       │       │   ├── Comment.java
│   │       │       │   ├── Like.java
│   │       │       │   └── Follow.java
│   │       │       ├── repository/    # 数据访问层
│   │       │       │   ├── UserRepository.java
│   │       │       │   ├── PostRepository.java
│   │       │       │   ├── CommentRepository.java
│   │       │       │   ├── LikeRepository.java
│   │       │       │   └── FollowRepository.java
│   │       │       ├── security/      # 安全配置
│   │       │       │   ├── JwtUtil.java
│   │       │       │   └── JwtAuthenticationFilter.java
│   │       │       └── dto/           # 数据传输对象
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
│   │   │   ├── RegisterScreen.tsx
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── MessagesScreen.tsx
│   │   │   ├── ChatScreen.tsx
│   │   │   ├── ProfileScreen.tsx
│   │   │   ├── EditProfileScreen.tsx
│   │   │   ├── PostDetailScreen.tsx
│   │   │   └── CreatePostScreen.tsx
│   │   ├── services/         # API 服务
│   │   │   ├── api.ts
│   │   │   ├── chatService.ts
│   │   │   ├── ConversationService.ts
│   │   │   ├── postService.ts
│   │   │   └── userService.ts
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
- Node.js 18+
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
- Go Chat: `http://localhost:8082`
- PostgreSQL: `localhost:5432`
- MinIO: `http://localhost:9000` (API), `http://localhost:9001` (Console)

### 3. 初始化数据库

```bash
# 连接数据库
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# 验证表已创建
\dt

# 查看表结构
\d users
\d posts
\d messages
\d follows

# 退出
\q
```

### 4. 启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm start

# 在手机上打开 Expo Go 应用扫描二维码
```

### 5. 配置前端连接

如果在真机测试，需要修改 API 地址为局域网 IP：

**frontend/src/services/api.ts:**
```typescript
const BASE_URL = 'http://192.168.0.250:8080';  // 改为你的 IP
```

**frontend/src/services/ConversationService.ts:**
```typescript
const API_URL = 'http://192.168.0.250:8082/api';
```

**frontend/src/services/chatService.ts:**
```typescript
this.ws = new WebSocket(`ws://192.168.0.250:8082/ws?token=...`);
```

## 🧪 测试功能

### 创建测试用户

```bash
# 注册用户 1
curl -X POST http://192.168.0.250:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "Alice",
    "email": "alice@test.com",
    "password": "password123"
  }'

# 注册用户 2
curl -X POST http://192.168.0.250:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "Bob",
    "email": "bob@test.com",
    "password": "password123"
  }'
```

### 测试聊天功能

```bash
# 连接数据库
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# 插入测试消息
INSERT INTO messages (sender_id, receiver_id, content, created_at) VALUES 
(1, 2, '你好！', NOW() - INTERVAL '10 minutes'),
(2, 1, '你好呀！', NOW() - INTERVAL '8 minutes'),
(1, 2, '今天天气不错', NOW() - INTERVAL '5 minutes');

# 验证数据
SELECT * FROM messages ORDER BY created_at DESC;

\q
```

### 测试关注功能

```bash
# 获取 token
TOKEN=$(curl -s -X POST http://192.168.0.250:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"password123"}' \
  | jq -r '.token')

# 关注用户 2
curl -X POST http://192.168.0.250:8080/api/users/2/follow \
  -H "Authorization: Bearer $TOKEN"

# 检查是否已关注
curl http://192.168.0.250:8080/api/users/2/is-following \
  -H "Authorization: Bearer $TOKEN"

# 获取关注统计
curl http://192.168.0.250:8080/api/users/1/follow-stats
```

## 📊 数据库表结构

### users (用户表)
```sql
- id (BIGSERIAL PRIMARY KEY)
- username (VARCHAR(50) UNIQUE)
- email (VARCHAR(100) UNIQUE)
- password_hash (VARCHAR(255))
- avatar_url (VARCHAR(500))
- bio (TEXT)
- created_at (TIMESTAMP)
```

### posts (帖子表)
```sql
- id (BIGSERIAL PRIMARY KEY)
- title (VARCHAR(200))
- content (TEXT)
- image_url (VARCHAR(500))
- author_id (BIGINT REFERENCES users)
- like_count (INTEGER)
- created_at (TIMESTAMP)
```

### comments (评论表)
```sql
- id (BIGSERIAL PRIMARY KEY)
- post_id (BIGINT REFERENCES posts)
- author_id (BIGINT REFERENCES users)
- content (TEXT)
- created_at (TIMESTAMP)
```

### likes (点赞表)
```sql
- id (BIGSERIAL PRIMARY KEY)
- post_id (BIGINT REFERENCES posts)
- user_id (BIGINT REFERENCES users)
- created_at (TIMESTAMP)
- UNIQUE(post_id, user_id)
```

### messages (消息表)
```sql
- id (BIGSERIAL PRIMARY KEY)
- sender_id (BIGINT REFERENCES users)
- receiver_id (BIGINT REFERENCES users)
- content (TEXT)
- created_at (TIMESTAMP)
- read (BOOLEAN)
```

### follows (关注表)
```sql
- id (BIGSERIAL PRIMARY KEY)
- follower_id (BIGINT REFERENCES users)
- following_id (BIGINT REFERENCES users)
- created_at (TIMESTAMP)
- UNIQUE(follower_id, following_id)
```

## 🔧 常用命令

### Docker 操作

```bash
# 启动所有服务
docker-compose up -d

# 停止所有服务
docker-compose down

# 重新构建并启动
docker-compose up -d --build

# 重新构建特定服务
docker-compose up -d --build backend
docker-compose up -d --build chat-service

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
\d users
\d messages
\d follows

# 查看数据
SELECT * FROM users;
SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;
SELECT * FROM follows;

# 查询关注关系
SELECT 
    f.id,
    u1.username as follower,
    u2.username as following,
    f.created_at
FROM follows f
JOIN users u1 ON f.follower_id = u1.id
JOIN users u2 ON f.following_id = u2.id;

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

# 构建生产版本
expo build:android
expo build:ios
```

## 🌐 API 接口文档

### 认证接口 (Spring Boot - 8080)

```bash
# 注册
POST /api/auth/register
Content-Type: application/json
{
  "username": "string",
  "email": "string",
  "password": "string"
}

# 登录
POST /api/auth/login
Content-Type: application/json
{
  "email": "string",
  "password": "string"
}

# 获取当前用户
GET /api/auth/me
Authorization: Bearer {token}
```

### 用户接口

```bash
# 获取用户信息
GET /api/users/{userId}

# 更新头像
POST /api/users/avatar
Authorization: Bearer {token}
Content-Type: multipart/form-data
avatar: file

# 更新个人资料
PUT /api/users/profile
Authorization: Bearer {token}
username=string&bio=string

# 关注/取消关注
POST /api/users/{userId}/follow
Authorization: Bearer {token}

# 检查是否已关注
GET /api/users/{userId}/is-following
Authorization: Bearer {token}

# 获取关注统计
GET /api/users/{userId}/follow-stats
```

### 帖子接口

```bash
# 获取帖子列表
GET /api/posts

# 创建帖子
POST /api/posts
Authorization: Bearer {token}
Content-Type: multipart/form-data

# 获取帖子详情
GET /api/posts/{id}

# 点赞
POST /api/posts/{id}/like
Authorization: Bearer {token}

# 获取评论
GET /api/posts/{id}/comments

# 发表评论
POST /api/posts/{id}/comments
Authorization: Bearer {token}
```

### 聊天接口 (Go Chat - 8082)

```bash
# 获取会话列表
GET /api/conversations
Authorization: Bearer {token}

# 获取聊天记录
GET /api/messages?userId={id}
Authorization: Bearer {token}

# WebSocket 连接
WS /ws?token={jwt}

# 消息格式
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
│React Native │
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
│:8080 │ │:8082 │
└──┬───┘ └──┬───┘
   │        │
   └────┬───┘
        │
   ┌────▼─────┐      ┌───────┐
   │PostgreSQL│      │ MinIO │
   │  :5432   │      │ :9000 │
   └──────────┘      └───────┘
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
- 消息持久化

## 🔐 环境变量

### Spring Boot

```properties
# application.properties
spring.datasource.url=jdbc:postgresql://postgres:5432/xhsdb
spring.datasource.username=xhsuser
spring.datasource.password=xhspass123

jwt.secret=xhs-clone-super-secret-key-2024-change-this-in-production
jwt.expiration=86400000

minio.endpoint=http://minio:9000
minio.external-endpoint=http://192.168.0.250:9000
minio.access-key=minioadmin
minio.secret-key=minioadmin123
minio.bucket-name=xhs-images
```

### Go Chat Service

```env
PORT=8082
DB_HOST=postgres
DB_PORT=5432
DB_USER=xhsuser
DB_PASSWORD=xhspass123
DB_NAME=xhsdb
JWT_SECRET=xhs-clone-super-secret-key-2024-change-this-in-production
```

## 🐛 故障排查

### 后端无法启动

```bash
# 查看日志
docker-compose logs backend
docker-compose logs chat-service

# 检查端口占用
lsof -i :8080
lsof -i :8082

# 重启服务
docker-compose restart backend
docker-compose restart chat-service

# 完全重新构建
docker-compose down
docker-compose up -d --build
```

### 前端连接失败

1. 检查 IP 地址是否正确
2. 确保手机和电脑在同一网络
3. 检查防火墙设置
4. 查看前端控制台日志
5. 确认后端服务已启动

### WebSocket 连接失败

```bash
# 测试 WebSocket
wscat -c "ws://192.168.0.250:8082/ws?token=YOUR_TOKEN"

# 查看 Go 服务日志
docker-compose logs -f chat-service

# 检查 Token 是否包含 userId
echo $TOKEN | cut -d'.' -f2 | base64 -d | jq .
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

### 头像上传失败

```bash
# 检查 MinIO 是否运行
docker-compose ps minio

# 检查 MinIO 日志
docker-compose logs minio

# 测试 MinIO 连接
curl http://192.168.0.250:9000/minio/health/live

# 访问 MinIO Console
open http://192.168.0.250:9001
```

## 📝 开发日志

### 已完成
- [x] 用户认证系统（JWT）
- [x] 内容发布功能（图文）
- [x] 社交互动（点赞/评论）
- [x] Go 聊天服务集成
- [x] WebSocket 实时通信
- [x] 头像上传功能
- [x] 关注/取消关注
- [x] Docker 容器化部署
- [x] Nginx 反向代理
- [x] 消息列表界面
- [x] 聊天界面优化
- [x] 头像占位符显示

### 待完成
- [ ] 从用户主页发起聊天
- [ ] 消息通知红点
- [ ] 图片多图上传
- [ ] 视频笔记
- [ ] 话题标签
- [ ] 搜索优化
- [ ] 推荐算法
- [ ] 数据统计

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 提交规范

```bash
feat: 添加新功能
fix: 修复 bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建/工具链更新
```

## 📄 许可证

MIT License

## 👥 联系方式

- Email: ts2015656@gmail.com
- GitHub: [@ANTI-Tony](https://github.com/ANTI-Tony)

---

## 🎉 致谢

感谢所有开源项目和贡献者！

**技术栈：**
- Spring Boot
- React Native
- Expo
- PostgreSQL
- MinIO
- Go
- WebSocket
- Docker
- Nginx

---

**项目状态：** 🟢 活跃开发中

**最后更新：** 2025-10-08