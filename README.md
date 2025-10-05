# 🎨 XHS Clone - 小红书克隆项目

一个使用 **React Native + Spring Boot** 构建的全栈社交内容分享应用，仿照小红书的核心功能。

## 📸 项目预览

- 用户注册/登录
- 发布图文笔记
- 浏览笔记流
- 点赞和评论
- 个人主页

---

## 🏗️ 技术栈

### 前端
- **React Native (Expo)** - 跨平台移动应用
- **TypeScript** - 类型安全
- **React Navigation** - 路由导航
- **Axios** - HTTP 请求
- **AsyncStorage** - 本地存储

### 后端
- **Spring Boot 3** - Java 后端框架
- **Spring Security + JWT** - 身份认证
- **Spring Data JPA** - ORM
- **PostgreSQL** - 关系型数据库
- **MinIO** - 对象存储（图片/视频）

---

## 📁 项目结构

```
xhs-clone/
├── frontend/           # React Native 前端
│   ├── src/
│   │   ├── screens/   # 页面组件
│   │   ├── services/  # API 服务
│   │   └── components/
│   └── package.json
│
├── backend/           # Spring Boot 后端
│   ├── src/main/java/com/xhsclone/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── model/
│   │   └── repository/
│   ├── src/main/resources/
│   │   └── application.yml
│   └── pom.xml
│
├── docker-compose.yml # 基础设施配置
├── README.md          # 本文件
├── BACKEND.md         # 后端实现指南
└── FRONTEND.md        # 前端实现指南
```

---

## 🚀 快速启动

### 前置要求

- Java 17+
- Node.js 18+
- Docker Desktop
- IDE (IntelliJ IDEA / VS Code)

### 1️⃣ 启动基础设施

```bash
# 启动 PostgreSQL 和 MinIO
docker-compose up -d

# 验证服务
# PostgreSQL: localhost:5432
# MinIO 控制台: http://localhost:9001 (minioadmin/minioadmin123)
```

### 2️⃣ 启动后端

```bash
cd backend

# 使用 Maven 运行
./mvnw spring-boot:run

# 或使用 IDE 运行 XhsCloneApplication.java
```

后端将运行在 `http://localhost:8080`

### 3️⃣ 启动前端

```bash
cd frontend

# 安装依赖
npm install

# 启动 Expo
npm start

# 然后按 'i' 启动 iOS 模拟器
# 或按 'a' 启动 Android 模拟器
```

### 4️⃣ 配置前端 API 地址

修改 `frontend/src/services/api.ts`：

```typescript
// 替换为你的电脑 IP 地址
const API_URL = 'http://192.168.x.x:8080/api';
```

**获取 IP 地址：**
```bash
# macOS/Linux
ifconfig | grep "inet "

# Windows
ipconfig
```

---

## 📊 数据库设计

### ER 关系图

```
User (1) ────< (N) Post (1) ────< (N) Comment
             └────< (N) Like
```

### 核心表

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `users` | 用户表 | id, username, email, password_hash, avatar_url |
| `posts` | 笔记表 | id, title, content, image_url, author_id |
| `comments` | 评论表 | id, content, author_id, post_id |
| `likes` | 点赞表 | id, user_id, post_id |

---

## 🔌 API 接口

### 认证接口
- `POST /api/auth/register` - 注册
- `POST /api/auth/login` - 登录
- `GET /api/auth/me` - 获取当前用户

### 笔记接口
- `GET /api/posts` - 获取笔记列表
- `GET /api/posts/{id}` - 获取笔记详情
- `POST /api/posts` - 创建笔记
- `DELETE /api/posts/{id}` - 删除笔记

### 互动接口
- `POST /api/posts/{id}/like` - 点赞
- `DELETE /api/posts/{id}/like` - 取消点赞
- `POST /api/posts/{id}/comments` - 评论
- `GET /api/posts/{id}/comments` - 获取评论列表

---

## 🗓️ 开发计划

| 周次 | 模块 | 任务 |
|------|------|------|
| 第1周 | 用户模块 | 注册登录 + JWT 鉴权 |
| 第2周 | 笔记模块 | 发布笔记 + 图片上传 |
| 第3周 | 互动模块 | 评论 + 点赞功能 |
| 第4周 | 优化部署 | UI 优化 + Docker 部署 |

---

## 📝 实现指南

- 📘 [后端实现指南](./BACKEND.md) - 查看详细的后端实现步骤
- 📱 [前端实现指南](./FRONTEND.md) - 查看详细的前端实现步骤

---

## 🛠️ 故障排查

### 后端无法启动
- 检查 PostgreSQL 是否运行：`docker ps`
- 检查端口 8080 是否被占用

### 前端无法连接后端
- 确认 `api.ts` 中的 IP 地址正确
- 确认手机和电脑在同一 WiFi
- 检查防火墙设置

### MinIO 图片上传失败
- 访问 http://localhost:9001 创建 bucket `xhs-images`
- 设置 bucket 为 public 权限

---

## 🎯 扩展功能（可选）

- [ ] 搜索功能（ElasticSearch）
- [ ] 实时通知（WebSocket）
- [ ] AI 推荐算法
- [ ] 地理位置标记
- [ ] 视频笔记支持
- [ ] 管理后台

---

## 📄 License

MIT License

---

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

---

**开始构建你的小红书吧！** 🚀

有问题请参考 [BACKEND.md](./BACKEND.md) 和 [FRONTEND.md](./FRONTEND.md)