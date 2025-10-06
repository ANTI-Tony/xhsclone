package handlers

import (
	"log"
	"net/http"
)

func ServeWs(hub *Hub, w http.ResponseWriter, r *http.Request) {
	// 从 context 获取用户ID (由 JWT middleware 设置)
	userID := r.Context().Value("userID").(int64)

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
