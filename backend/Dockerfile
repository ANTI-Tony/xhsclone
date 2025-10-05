# 构建阶段
FROM gradle:8.5-jdk17 AS build
WORKDIR /app

# 复制 Gradle 配置文件
COPY build.gradle settings.gradle ./
COPY gradle ./gradle

# 下载依赖（利用缓存）
RUN gradle dependencies --no-daemon

# 复制源代码
COPY src ./src

# 构建应用
RUN gradle bootJar --no-daemon

# 运行阶段 - 使用标准 JRE 镜像（兼容 ARM/M1）
FROM eclipse-temurin:17-jre
WORKDIR /app

# 复制构建的 jar 文件
COPY --from=build /app/build/libs/*.jar app.jar

# 暴露端口
EXPOSE 8080

# 启动应用
ENTRYPOINT ["java", "-jar", "app.jar"]