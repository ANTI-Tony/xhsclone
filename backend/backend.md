# 📘 后端实现指南 - Spring Boot

本文档详细说明如何实现 XHS Clone 的后端服务。

---

## 📦 项目初始化

### 1. 项目结构

```bash
cd xhs-clone/backend
```

### 2. 核心文件清单

#### ✅ 必须创建的文件

```
backend/
├── pom.xml                              # Maven 依赖配置
├── src/main/resources/
│   └── application.yml                  # Spring Boot 配置
└── src/main/java/com/xhsclone/
    ├── XhsCloneApplication.java         # 主启动类
    ├── model/                           # 实体类
    │   ├── User.java
    │   ├── Post.java
    │   ├── Comment.java
    │   └── Like.java
    ├── repository/                      # 数据访问层
    │   ├── UserRepository.java
    │   ├── PostRepository.java
    │   ├── CommentRepository.java
    │   └── LikeRepository.java
    ├── service/                         # 业务逻辑层
    │   ├── AuthService.java
    │   ├── PostService.java
    │   ├── CommentService.java
    │   └── StorageService.java
    ├── controller/                      # 控制器层
    │   ├── AuthController.java
    │   ├── PostController.java
    │   └── CommentController.java
    ├── dto/                            # 数据传输对象
    │   ├── LoginRequest.java
    │   ├── RegisterRequest.java
    │   ├── AuthResponse.java
    │   └── PostResponse.java
    ├── config/                         # 配置类
    │   ├── SecurityConfig.java
    │   └── MinioConfig.java
    └── security/                       # 安全相关
        ├── JwtUtil.java
        └── JwtAuthenticationFilter.java
```

---

## 🔧 配置文件

### pom.xml - Maven 依赖

**关键依赖：**
- `spring-boot-starter-web` - Web 框架
- `spring-boot-starter-data-jpa` - JPA/Hibernate
- `spring-boot-starter-security` - 安全框架
- `jjwt-api` - JWT 令牌
- `postgresql` - PostgreSQL 驱动
- `minio` - MinIO 客户端
- `lombok` - 减少样板代码

### application.yml - 应用配置

**关键配置项：**

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/xhsdb
    username: xhsuser
    password: xhspass123
  
  jpa:
    hibernate:
      ddl-auto: update  # 自动建表
    show-sql: true

jwt:
  secret: your-secret-key-change-in-production
  expiration: 86400000  # 24小时

minio:
  endpoint: http://localhost:9000
  access-key: minioadmin
  secret-key: minioadmin123
  bucket-name: xhs-images
```

---

## 🗃️ 数据模型实现

### 1. User.java - 用户实体

**字段：**
- `id` - 主键
- `username` - 用户名（唯一）
- `email` - 邮箱（唯一）
- `passwordHash` - 密码哈希
- `avatarUrl` - 头像 URL
- `bio` - 个人简介
- `createdAt` - 创建时间

**关系：**
- `@OneToMany posts` - 用户的笔记
- `@OneToMany comments` - 用户的评论
- `@OneToMany likes` - 用户的点赞

### 2. Post.java - 笔记实体

**字段：**
- `id` - 主键
- `title` - 标题
- `content` - 内容
- `imageUrl` - 图片 URL
- `createdAt` - 创建时间

**关系：**
- `@ManyToOne author` - 作者（User）
- `@OneToMany comments` - 评论列表
- `@OneToMany likes` - 点赞列表

### 3. Comment.java - 评论实体

**字段：**
- `id` - 主键
- `content` - 评论内容
- `createdAt` - 创建时间

**关系：**
- `@ManyToOne author` - 评论者（User）
- `@ManyToOne post` - 所属笔记（Post）

### 4. Like.java - 点赞实体

**字段：**
- `id` - 主键
- `createdAt` - 点赞时间

**关系：**
- `@ManyToOne user` - 点赞用户
- `@ManyToOne post` - 被点赞笔记

**约束：**
```java
@UniqueConstraint(columnNames = {"user_id", "post_id"})
```

---

## 🔐 安全与认证

### 1. JWT 工具类 (JwtUtil.java)

**核心方法：**
- `generateToken(String email)` - 生成 Token
- `getEmailFromToken(String token)` - 解析 Token
- `validateToken(String token)` - 验证 Token

**实现要点：**
```java
// 使用 JJWT 0.12+ API
SecretKey key = Keys.hmacShaKeyFor(secret.getBytes());

Jwts.builder()
    .subject(email)
    .issuedAt(new Date())
    .expiration(new Date(System.currentTimeMillis() + expiration))
    .signWith(key)
    .compact();
```

### 2. JWT 过滤器 (JwtAuthenticationFilter.java)

**功能：**
1. 从请求头提取 `Authorization: Bearer <token>`
2. 验证 Token 有效性
3. 从 Token 解析用户信息
4. 设置到 Spring Security Context

### 3. Security 配置 (SecurityConfig.java)

**核心配置：**
```java
http
    .csrf(csrf -> csrf.disable())
    .sessionManagement(session -> 
        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/auth/**").permitAll()
        .anyRequest().authenticated()
    )
    .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
```

---

## 📡 API 接口实现

### 1. AuthController

#### POST /api/auth/register

**请求体：**
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}
```

**响应：**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "testuser",
    "email": "test@example.com"
  }
}
```

**实现要点：**
1. 验证用户名/邮箱唯一性
2. 使用 BCrypt 加密密码
3. 保存用户到数据库
4. 生成 JWT Token
5. 返回 Token 和用户信息

#### POST /api/auth/login

**逻辑：**
1. 根据 email 查找用户
2. 验证密码（BCrypt.matches）
3. 生成 JWT Token
4. 返回响应

#### GET /api/auth/me

**Headers：** `Authorization: Bearer <token>`

**实现：**
```java
@GetMapping("/me")
public ResponseEntity<?> getCurrentUser(@AuthenticationPrincipal User user) {
    return ResponseEntity.ok(user);
}
```

---

### 2. PostController

#### GET /api/posts - 获取笔记列表

**响应：**
```json
[
  {
    "id": 1,
    "title": "标题",
    "content": "内容",
    "imageUrl": "http://...",
    "author": {
      "id": 1,
      "username": "user1"
    },
    "likeCount": 10,
    "commentCount": 5,
    "createdAt": "2024-01-01T10:00:00"
  }
]
```

**实现：**
```java
return postRepository.findAllByOrderByCreatedAtDesc();
```

#### POST /api/posts - 创建笔记

**请求（multipart/form-data）：**
- `title` - 标题
- `content` - 内容
- `image` - 图片文件（可选）

**实现流程：**
1. 验证用户身份（从 JWT）
2. 上传图片到 MinIO（如果有）
3. 创建 Post 对象
4. 保存到数据库
5. 返回创建的笔记

#### POST /api/posts/{id}/like - 点赞

**实现：**
```java
// 检查是否已点赞
if (likeRepository.existsByUserIdAndPostId(userId, postId)) {
    throw new Exception("Already liked");
}

Like like = new Like();
like.setUser(user);
like.setPost(post);
likeRepository.save(like);
```

#### DELETE /api/posts/{id}/like - 取消点赞

```java
likeRepository.deleteByUserIdAndPostId(userId, postId);
```

---

### 3. CommentController

#### POST /api/posts/{id}/comments

**请求体：**
```json
{
  "content": "这是评论内容"
}
```

**实现：**
```java
Comment comment = new Comment();
comment.setContent(content);
comment.setAuthor(currentUser);
comment.setPost(post);
return commentRepository.save(comment);
```

---

## 💾 MinIO 图片存储

### MinioConfig.java

**配置 MinIO 客户端：**
```java
@Bean
public MinioClient minioClient() {
    return MinioClient.builder()
        .endpoint(minioEndpoint)
        .credentials(accessKey, secretKey)
        .build();
}
```

### StorageService.java

**核心方法：**

```java
public String uploadImage(MultipartFile file) throws Exception {
    String filename = UUID.randomUUID().toString() + ".jpg";
    
    minioClient.putObject(
        PutObjectArgs.builder()
            .bucket(bucketName)
            .object(filename)
            .stream(file.getInputStream(), file.getSize(), -1)
            .contentType(file.getContentType())
            .build()
    );
    
    return minioEndpoint + "/" + bucketName + "/" + filename;
}
```

**初始化 Bucket：**
```java
@PostConstruct
public void init() {
    try {
        if (!minioClient.bucketExists(
            BucketExistsArgs.builder().bucket(bucketName).build())) {
            minioClient.makeBucket(
                MakeBucketArgs.builder().bucket(bucketName).build());
        }
    } catch (Exception e) {
        throw new RuntimeException("MinIO init failed", e);
    }
}
```

---

## 🚀 启动流程

### 1. 启动基础设施

```bash
docker-compose up -d
```

### 2. 初始化 MinIO

访问 http://localhost:9001
1. 登录（minioadmin / minioadmin123）
2. 创建 bucket `xhs-images`
3. 设置为 Public 访问

### 3. 运行 Spring Boot

```bash
cd backend
./mvnw spring-boot:run
```

或在 IDE 中运行 `XhsCloneApplication.java`

### 4. 验证服务

```bash
curl http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@example.com","password":"123456"}'
```

---

## 🐛 常见问题

### 1. 数据库连接失败
- 检查 PostgreSQL 是否运行：`docker ps`
- 验证连接信息：`application.yml` 中的配置

### 2. JWT Token 无效
- 检查 secret key 是否一致
- 确认 Token 格式：`Bearer <token>`

### 3. MinIO 上传失败
- 确认 bucket 已创建
- 检查权限设置
- 验证网络连接

### 4. CORS 错误
- 确认 `SecurityConfig` 中 CORS 配置
- 添加前端 URL 到 `allowedOrigins`

---

## ✅ 实现检查清单

### 基础功能
- [ ] 用户注册（邮箱验证、密码加密）
- [ ] 用户登录（JWT 生成）
- [ ] Token 验证（Filter）
- [ ] 获取当前用户

### 笔记功能
- [ ] 创建笔记（含图片上传）
- [ ] 获取笔记列表（按时间排序）
- [ ] 获取笔记详情
- [ ] 删除笔记（权限验证）

### 互动功能
- [ ] 点赞笔记（防重复）
- [ ] 取消点赞
- [ ] 添加评论
- [ ] 获取评论列表

### 存储功能
- [ ] MinIO 初始化
- [ ] 图片上传
- [ ] 生成公开访问 URL

---

## 📚 扩展建议

1. **异常处理**：统一异常处理 `@ControllerAdvice`
2. **参数验证**：使用 `@Valid` 和 Bean Validation
3. **分页查询**：`Pageable` 支持
4. **日志记录**：`@Slf4j` 记录关键操作
5. **单元测试**：JUnit + Mockito
6. **API 文档**：集成 Swagger/SpringDoc

---

完成后请参考 [FRONTEND.md](./FRONTEND.md) 实现前端！