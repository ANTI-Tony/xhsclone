package handlers

import (
	"log"
	"net/http"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		// 开发环境允许所有来源
		// 生产环境应该检查 Origin
		origin := r.Header.Get("Origin")
		log.Printf("🔍 WebSocket Origin: %s", origin)
		return true // 允许所有来源（开发环境）
	},
}

func ServeWs(hub *Hub, w http.ResponseWriter, r *http.Request) {
	// ⭐ 从 context 中获取 userId（由 middleware.JWTAuth 设置）
	userIDValue := r.Context().Value("userId")
	if userIDValue == nil {
		log.Println("❌ No userId in context")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	userID, ok := userIDValue.(int64)
	if !ok {
		log.Printf("❌ Invalid userId type: %T", userIDValue)
		http.Error(w, "Invalid user ID type", http.StatusBadRequest)
		return
	}

	log.Printf("📡 WebSocket connection attempt for user: %d", userID)

	// 升级为 WebSocket
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("❌ WebSocket upgrade error: %v", err)
		return
	}

	log.Printf("✅ WebSocket upgraded successfully for user: %d", userID)

	// 创建客户端
	client := &Client{
		hub:    hub,
		conn:   conn,
		send:   make(chan []byte, 256),
		userID: userID,
	}

	// 注册客户端
	client.hub.register <- client

	log.Printf("✅ Client registered and starting pumps for user: %d", userID)

	// 启动读写循环
	go client.writePump()
	go client.readPump()
}
