package handlers

import (
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/golang-jwt/jwt/v5"
)

func ServeWs(hub *Hub, w http.ResponseWriter, r *http.Request) {
	// 尝试从多个来源获取 token
	var tokenString string

	// 1. 从 URL 参数获取（React Native 支持）
	if token := r.URL.Query().Get("token"); token != "" {
		tokenString = token
	} else if auth := r.Header.Get("Authorization"); auth != "" {
		// 2. 从 Header 获取（Web 支持）
		tokenString = strings.TrimPrefix(auth, "Bearer ")
	}

	if tokenString == "" {
		http.Error(w, "Missing token", http.StatusUnauthorized)
		return
	}

	// 验证 JWT
	secret := os.Getenv("JWT_SECRET")
	if secret == "" {
		secret = "your-secret-key"
	}

	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		return []byte(secret), nil
	})

	if err != nil || !token.Valid {
		http.Error(w, "Invalid token", http.StatusUnauthorized)
		return
	}

	claims := token.Claims.(jwt.MapClaims)
	userID := int64(claims["userId"].(float64))

	// 升级为 WebSocket
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("WebSocket upgrade error:", err)
		return
	}

	client := &Client{
		hub:    hub,
		conn:   conn,
		send:   make(chan []byte, 256),
		userID: userID,
	}

	client.hub.register <- client

	go client.writePump()
	go client.readPump()
}
