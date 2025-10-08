#  Full Stack Social Media Platform Project

A full-featured social media application inspired by Xiaohongshu (RedNote), featuring content sharing, social interactions, and real-time chat.

## 🎯 Project Overview

This project implements a modern microservices architecture with the following tech stack:
- 📱 **Frontend**: React Native + Expo
- 🔧 **Backend**: Spring Boot (Java) + Go (Chat Service)
- 💾 **Database**: PostgreSQL
- 📦 **Object Storage**: MinIO
- 🔀 **Reverse Proxy**: Nginx

## 📋 Features

### ✅ Implemented Features
- 🔐 **User System**
    - User registration/login (JWT authentication)
    - Profile editing
    - Avatar upload
    - Follow/unfollow functionality

- 📝 **Content Features**
    - Image and text post creation
    - Post detail view
    - Image upload (MinIO)
    - Like/favorite posts
    - Comment system

- 💬 **Chat System**
    - Real-time chat (WebSocket)
    - Message list
    - Chat interface
    - Real-time message push
    - Offline messages
    - Avatar display

- 🔍 **Additional Features**
    - Waterfall feed homepage
    - Search functionality
    - Marketplace placeholder
    - User profile page
    - Follow/follower statistics

### 🚧 Upcoming Features
- Initiate chat from user profile
- Message notification badges
- Multiple image upload
- Video posts
- Topic hashtags
- Enhanced search

## 🏗️ Project Structure

```
xhsclone/
├── backend/                    # Spring Boot backend
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/xhsclone/
│   │       │       ├── controller/    # API controllers
│   │       │       │   ├── AuthController.java
│   │       │       │   ├── PostController.java
│   │       │       │   └── UserController.java
│   │       │       ├── service/       # Business logic
│   │       │       │   ├── AuthService.java
│   │       │       │   ├── UserService.java
│   │       │       │   ├── FollowService.java
│   │       │       │   ├── StorageService.java
│   │       │       │   └── MinioService.java
│   │       │       ├── model/         # Data models
│   │       │       │   ├── User.java
│   │       │       │   ├── Post.java
│   │       │       │   ├── Comment.java
│   │       │       │   ├── Like.java
│   │       │       │   └── Follow.java
│   │       │       ├── repository/    # Data access layer
│   │       │       │   ├── UserRepository.java
│   │       │       │   ├── PostRepository.java
│   │       │       │   ├── CommentRepository.java
│   │       │       │   ├── LikeRepository.java
│   │       │       │   └── FollowRepository.java
│   │       │       ├── security/      # Security configuration
│   │       │       │   ├── JwtUtil.java
│   │       │       │   └── JwtAuthenticationFilter.java
│   │       │       └── dto/           # Data transfer objects
│   │       └── resources/
│   │           └── application.properties
│   ├── Dockerfile
│   └── build.gradle
│
├── chat-service/              # Go chat service
│   ├── main.go
│   ├── config/
│   │   └── config.go
│   ├── db/
│   │   └── db.go
│   ├── handlers/
│   │   ├── hub.go           # WebSocket hub
│   │   ├── client.go        # Client management
│   │   ├── websocket.go     # WebSocket handling
│   │   └── http.go          # HTTP API
│   ├── models/
│   │   └── message.go
│   ├── middleware/
│   │   └── auth.go
│   ├── Dockerfile
│   ├── go.mod
│   └── go.sum
│
├── frontend/                  # React Native frontend
│   ├── src/
│   │   ├── screens/          # Screen components
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── MessagesScreen.tsx
│   │   │   ├── ChatScreen.tsx
│   │   │   ├── ProfileScreen.tsx
│   │   │   ├── EditProfileScreen.tsx
│   │   │   ├── PostDetailScreen.tsx
│   │   │   └── CreatePostScreen.tsx
│   │   ├── services/         # API services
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
│   │   └── components/       # Shared components
│   ├── package.json
│   └── app.json
│
├── docker-compose.yml        # Docker orchestration
├── nginx.conf               # Nginx configuration
└── README.md               # This file
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+
- Expo CLI
- iOS Simulator or Android device

### 1. Clone the Repository

```bash
git clone https://github.com/ANTI-Tony/xhsclone.git
cd xhsclone
```

### 2. Start Backend Services

```bash
# Start all backend services (PostgreSQL, MinIO, Spring Boot, Go Chat, Nginx)
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

**Service Ports:**
- Nginx: `http://localhost:80` (unified entry point)
- Spring Boot: `http://localhost:8080`
- Go Chat: `http://localhost:8082`
- PostgreSQL: `localhost:5432`
- MinIO: `http://localhost:9000` (API), `http://localhost:9001` (Console)

### 3. Initialize Database

```bash
# Connect to database
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# Verify tables created
\dt

# View table structure
\d users
\d posts
\d messages
\d follows

# Exit
\q
```

### 4. Start Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start

# Open Expo Go app on your phone and scan the QR code
```

### 5. Configure Frontend Connection

For testing on physical devices, update API addresses to your local network IP:

**frontend/src/services/api.ts:**
```typescript
const BASE_URL = 'http://192.168.0.250:8080';  // Change to your IP
```

**frontend/src/services/ConversationService.ts:**
```typescript
const API_URL = 'http://192.168.0.250:8082/api';
```

**frontend/src/services/chatService.ts:**
```typescript
this.ws = new WebSocket(`ws://192.168.0.250:8082/ws?token=...`);
```

## 🧪 Testing Features

### Create Test Users

```bash
# Register user 1
curl -X POST http://192.168.0.250:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "Alice",
    "email": "alice@test.com",
    "password": "password123"
  }'

# Register user 2
curl -X POST http://192.168.0.250:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "Bob",
    "email": "bob@test.com",
    "password": "password123"
  }'
```

### Test Chat Functionality

```bash
# Connect to database
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# Insert test messages
INSERT INTO messages (sender_id, receiver_id, content, created_at) VALUES 
(1, 2, 'Hello!', NOW() - INTERVAL '10 minutes'),
(2, 1, 'Hi there!', NOW() - INTERVAL '8 minutes'),
(1, 2, 'Nice weather today', NOW() - INTERVAL '5 minutes');

# Verify data
SELECT * FROM messages ORDER BY created_at DESC;

\q
```

### Test Follow Functionality

```bash
# Get token
TOKEN=$(curl -s -X POST http://192.168.0.250:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"password123"}' \
  | jq -r '.token')

# Follow user 2
curl -X POST http://192.168.0.250:8080/api/users/2/follow \
  -H "Authorization: Bearer $TOKEN"

# Check if following
curl http://192.168.0.250:8080/api/users/2/is-following \
  -H "Authorization: Bearer $TOKEN"

# Get follow statistics
curl http://192.168.0.250:8080/api/users/1/follow-stats
```

## 📊 Database Schema

### users (User Table)
```sql
- id (BIGSERIAL PRIMARY KEY)
- username (VARCHAR(50) UNIQUE)
- email (VARCHAR(100) UNIQUE)
- password_hash (VARCHAR(255))
- avatar_url (VARCHAR(500))
- bio (TEXT)
- created_at (TIMESTAMP)
```

### posts (Post Table)
```sql
- id (BIGSERIAL PRIMARY KEY)
- title (VARCHAR(200))
- content (TEXT)
- image_url (VARCHAR(500))
- author_id (BIGINT REFERENCES users)
- like_count (INTEGER)
- created_at (TIMESTAMP)
```

### comments (Comment Table)
```sql
- id (BIGSERIAL PRIMARY KEY)
- post_id (BIGINT REFERENCES posts)
- author_id (BIGINT REFERENCES users)
- content (TEXT)
- created_at (TIMESTAMP)
```

### likes (Like Table)
```sql
- id (BIGSERIAL PRIMARY KEY)
- post_id (BIGINT REFERENCES posts)
- user_id (BIGINT REFERENCES users)
- created_at (TIMESTAMP)
- UNIQUE(post_id, user_id)
```

### messages (Message Table)
```sql
- id (BIGSERIAL PRIMARY KEY)
- sender_id (BIGINT REFERENCES users)
- receiver_id (BIGINT REFERENCES users)
- content (TEXT)
- created_at (TIMESTAMP)
- read (BOOLEAN)
```

### follows (Follow Table)
```sql
- id (BIGSERIAL PRIMARY KEY)
- follower_id (BIGINT REFERENCES users)
- following_id (BIGINT REFERENCES users)
- created_at (TIMESTAMP)
- UNIQUE(follower_id, following_id)
```

## 🔧 Common Commands

### Docker Operations

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Rebuild and start
docker-compose up -d --build

# Rebuild specific service
docker-compose up -d --build backend
docker-compose up -d --build chat-service

# View logs
docker-compose logs -f [service-name]

# Check service status
docker-compose ps

# Clean all data (use with caution)
docker-compose down -v
```

### Database Operations

```bash
# Connect to database
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb

# List all tables
\dt

# View table structure
\d users
\d messages
\d follows

# Query data
SELECT * FROM users;
SELECT * FROM messages ORDER BY created_at DESC LIMIT 10;
SELECT * FROM follows;

# Query follow relationships
SELECT 
    f.id,
    u1.username as follower,
    u2.username as following,
    f.created_at
FROM follows f
JOIN users u1 ON f.follower_id = u1.id
JOIN users u2 ON f.following_id = u2.id;

# Exit
\q
```

### Frontend Operations

```bash
cd frontend

# Install dependencies
npm install

# Start
npm start

# Clear cache
npm start -- --clear

# Reset Metro Bundler
npm start -- --reset-cache

# Build production version
expo build:android
expo build:ios
```

## 🌐 API Documentation

### Authentication Endpoints (Spring Boot - 8080)

```bash
# Register
POST /api/auth/register
Content-Type: application/json
{
  "username": "string",
  "email": "string",
  "password": "string"
}

# Login
POST /api/auth/login
Content-Type: application/json
{
  "email": "string",
  "password": "string"
}

# Get current user
GET /api/auth/me
Authorization: Bearer {token}
```

### User Endpoints

```bash
# Get user information
GET /api/users/{userId}

# Update avatar
POST /api/users/avatar
Authorization: Bearer {token}
Content-Type: multipart/form-data
avatar: file

# Update profile
PUT /api/users/profile
Authorization: Bearer {token}
username=string&bio=string

# Follow/unfollow
POST /api/users/{userId}/follow
Authorization: Bearer {token}

# Check if following
GET /api/users/{userId}/is-following
Authorization: Bearer {token}

# Get follow statistics
GET /api/users/{userId}/follow-stats
```

### Post Endpoints

```bash
# Get post list
GET /api/posts

# Create post
POST /api/posts
Authorization: Bearer {token}
Content-Type: multipart/form-data

# Get post details
GET /api/posts/{id}

# Like post
POST /api/posts/{id}/like
Authorization: Bearer {token}

# Get comments
GET /api/posts/{id}/comments

# Post comment
POST /api/posts/{id}/comments
Authorization: Bearer {token}
```

### Chat Endpoints (Go Chat - 8082)

```bash
# Get conversation list
GET /api/conversations
Authorization: Bearer {token}

# Get chat history
GET /api/messages?userId={id}
Authorization: Bearer {token}

# WebSocket connection
WS /ws?token={jwt}

# Message format
{
  "type": "message",
  "to": 2,
  "content": "Hello"
}
```

## 🏗️ Architecture

### System Architecture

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

### Chat Architecture

```
Client A ─┐
          ├─→ Go WebSocket Hub ─→ PostgreSQL
Client B ─┘
```

**Features:**
- Real-time bidirectional communication
- Automatic reconnection mechanism
- Offline message storage
- JWT authentication protection
- Message persistence

## 🔐 Environment Variables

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

## 🐛 Troubleshooting

### Backend Won't Start

```bash
# View logs
docker-compose logs backend
docker-compose logs chat-service

# Check port usage
lsof -i :8080
lsof -i :8082

# Restart services
docker-compose restart backend
docker-compose restart chat-service

# Complete rebuild
docker-compose down
docker-compose up -d --build
```

### Frontend Connection Issues

1. Verify IP address is correct
2. Ensure phone and computer are on the same network
3. Check firewall settings
4. Review frontend console logs
5. Confirm backend services are running

### WebSocket Connection Failure

```bash
# Test WebSocket
wscat -c "ws://192.168.0.250:8082/ws?token=YOUR_TOKEN"

# View Go service logs
docker-compose logs -f chat-service

# Check if Token contains userId
echo $TOKEN | cut -d'.' -f2 | base64 -d | jq .
```

### Database Issues

```bash
# Check database connection
docker exec -it xhs-postgres pg_isready -U xhsuser

# View table structure
docker exec -it xhs-postgres psql -U xhsuser -d xhsdb -c "\dt"

# Reset database (use with caution)
docker-compose down -v
docker-compose up -d
```

### Avatar Upload Failure

```bash
# Check if MinIO is running
docker-compose ps minio

# Check MinIO logs
docker-compose logs minio

# Test MinIO connection
curl http://192.168.0.250:9000/minio/health/live

# Access MinIO Console
open http://192.168.0.250:9001
```

## 📝 Development Log

### Completed
- [x] User authentication system (JWT)
- [x] Content publishing (images and text)
- [x] Social interactions (likes/comments)
- [x] Go chat service integration
- [x] WebSocket real-time communication
- [x] Avatar upload functionality
- [x] Follow/unfollow
- [x] Docker containerization
- [x] Nginx reverse proxy
- [x] Message list interface
- [x] Chat interface optimization
- [x] Avatar placeholder display

### To Do
- [ ] Initiate chat from user profile
- [ ] Message notification badges
- [ ] Multiple image upload
- [ ] Video posts
- [ ] Topic hashtags
- [ ] Enhanced search
- [ ] Recommendation algorithm
- [ ] Data analytics

## 🤝 Contributing

Issues and Pull Requests are welcome!

### Commit Convention

```bash
feat: Add new feature
fix: Fix bug
docs: Documentation update
style: Code formatting
refactor: Code refactoring
test: Testing related
chore: Build/toolchain updates
```

## 📄 License

MIT License

## 👥 Contact

- Email: ts2015656@gmail.com
- GitHub: [@ANTI-Tony](https://github.com/ANTI-Tony)

---

## 🎉 Acknowledgments

Thanks to all open source projects and contributors!

**Tech Stack:**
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

**Project Status:** 🟢 Active Development

**Last Updated:** 2025-10-08