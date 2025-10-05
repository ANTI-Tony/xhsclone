#!/bin/bash

echo "🚀 开始部署 XHS Clone..."

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 1. 停止旧容器
echo -e "${BLUE}📦 停止旧容器...${NC}"
docker-compose down

# 2. 构建后端镜像
echo -e "${BLUE}🔨 构建后端镜像...${NC}"
docker-compose build backend

# 3. 启动所有服务
echo -e "${BLUE}▶️  启动所有服务...${NC}"
docker-compose up -d

# 4. 等待服务启动
echo -e "${BLUE}⏳ 等待服务启动...${NC}"
sleep 10

# 5. 配置 MinIO
echo -e "${BLUE}🗂  配置 MinIO bucket...${NC}"
docker exec xhs-minio mc alias set myminio http://localhost:9000 minioadmin minioadmin123
docker exec xhs-minio mc mb myminio/xhs-images --ignore-existing
docker exec xhs-minio mc anonymous set download myminio/xhs-images

# 6. 检查服务状态
echo -e "${BLUE}🔍 检查服务状态...${NC}"
docker-compose ps

# 7. 显示访问信息
echo -e "${GREEN}"
echo "✅ 部署完成！"
echo ""
echo "📍 服务地址："
echo "  后端 API:     http://localhost:8080/api"
echo "  MinIO 控制台: http://localhost:9001"
echo "  PostgreSQL:   localhost:5432"
echo ""
echo "🔑 登录信息："
echo "  MinIO: minioadmin / minioadmin123"
echo "  PostgreSQL: xhsuser / xhspass123"
echo ""
echo "📱 前端配置："
echo "  修改 frontend/src/services/api.ts"
echo "  将 API_URL 改为你的服务器 IP:8080/api"
echo -e "${NC}"

# 8. 查看后端日志
echo -e "${BLUE}📋 后端日志（Ctrl+C 退出）：${NC}"
docker-compose logs -f backend