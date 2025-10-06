package main

import (
	"chat-service/config"
	"chat-service/db"
	"chat-service/handlers"
	"chat-service/middleware"
	"log"
	"net/http"
)

func main() {
	// 加载配置
	cfg := config.LoadConfig()

	// 初始化数据库
	database := db.InitDB(cfg)
	defer database.Close()

	// 创建 WebSocket Hub
	hub := handlers.NewHub(database)
	go hub.Run()

	// 路由
	http.HandleFunc("/ws", middleware.JWTAuth(func(w http.ResponseWriter, r *http.Request) {
		handlers.ServeWs(hub, w, r)
	}))

	http.HandleFunc("/api/conversations", middleware.JWTAuth(func(w http.ResponseWriter, r *http.Request) {
		handlers.GetConversations(database, w, r)
	}))

	http.HandleFunc("/api/messages", middleware.JWTAuth(func(w http.ResponseWriter, r *http.Request) {
		handlers.GetMessages(database, w, r)
	}))

	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("OK"))
	})

	log.Printf("Chat server started on :%s", cfg.Port)
	log.Fatal(http.ListenAndServe(":"+cfg.Port, nil))
}
