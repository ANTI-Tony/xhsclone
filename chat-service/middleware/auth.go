package middleware

import (
	"context"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/golang-jwt/jwt/v5"
)

func JWTAuth(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// ⭐ 支持从 URL 参数或 Header 获取 token
		var tokenString string

		// 1. 先尝试从 URL 参数获取（WebSocket 连接）
		if token := r.URL.Query().Get("token"); token != "" {
			tokenString = token
			log.Printf("🔑 Token from URL query param")
		} else {
			// 2. 从 Header 获取（HTTP API）
			authHeader := r.Header.Get("Authorization")
			if authHeader == "" {
				log.Println("❌ Missing authorization header and token param")
				http.Error(w, "Missing authorization header", http.StatusUnauthorized)
				return
			}
			tokenString = strings.TrimPrefix(authHeader, "Bearer ")
			log.Printf("🔑 Token from Authorization header")
		}

		// 获取 JWT Secret
		secret := os.Getenv("JWT_SECRET")
		if secret == "" {
			secret = "xhs-clone-super-secret-key-2024-change-this-in-production"
			log.Println("⚠️  Using default JWT secret")
		}

		// 解析 JWT
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			// 验证签名算法
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				log.Printf("❌ Unexpected signing method: %v", token.Header["alg"])
				return nil, jwt.ErrSignatureInvalid
			}
			return []byte(secret), nil
		})

		if err != nil {
			log.Printf("❌ Token parse error: %v", err)
			http.Error(w, "Invalid token", http.StatusUnauthorized)
			return
		}

		if !token.Valid {
			log.Println("❌ Token is not valid")
			http.Error(w, "Invalid token", http.StatusUnauthorized)
			return
		}

		// 提取 claims
		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok {
			log.Println("❌ Failed to parse claims")
			http.Error(w, "Invalid token claims", http.StatusUnauthorized)
			return
		}

		// ⭐ 调试：打印所有 claims
		log.Printf("📋 JWT Claims: %+v", claims)

		// ⭐ 从 claims 中提取 userId
		userIDFloat, ok := claims["userId"].(float64)
		if !ok {
			log.Printf("❌ No userId in token claims. Claims: %+v", claims)
			http.Error(w, "Invalid token: missing userId", http.StatusUnauthorized)
			return
		}

		userID := int64(userIDFloat)
		log.Printf("✅ User authenticated: %d (email: %v)", userID, claims["email"])

		// ⭐ 将 userId 存入 context（注意 key 是 "userId"，与 websocket.go 一致）
		ctx := context.WithValue(r.Context(), "userId", userID)
		next.ServeHTTP(w, r.WithContext(ctx))
	}
}
