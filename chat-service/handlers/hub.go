package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"time"
)

type Hub struct {
	clients    map[int64]*Client
	broadcast  chan BroadcastMessage
	register   chan *Client
	unregister chan *Client
	db         *sql.DB
}

// 定义带 From 字段的消息类型
type BroadcastMessage struct {
	From      int64  `json:"from"`
	To        int64  `json:"to"`
	Content   string `json:"content"`
	Type      string `json:"type"`
	Timestamp string `json:"timestamp"`
}

func NewHub(db *sql.DB) *Hub {
	return &Hub{
		broadcast:  make(chan BroadcastMessage),
		register:   make(chan *Client),
		unregister: make(chan *Client),
		clients:    make(map[int64]*Client),
		db:         db,
	}
}

func (h *Hub) Run() {
	log.Println("🚀 Hub started and running")

	for {
		select {
		case client := <-h.register:
			h.clients[client.userID] = client
			log.Printf("✅ User %d connected. Total online: %d", client.userID, len(h.clients))
			log.Printf("📊 Online users: %v", h.getOnlineUserIDs())

		case client := <-h.unregister:
			if _, ok := h.clients[client.userID]; ok {
				delete(h.clients, client.userID)
				close(client.send)
				log.Printf("❌ User %d disconnected. Total online: %d", client.userID, len(h.clients))
				log.Printf("📊 Online users: %v", h.getOnlineUserIDs())
			}

		case message := <-h.broadcast:
			log.Printf("📢 Broadcasting: from=%d, to=%d, type=%s, content=%s",
				message.From, message.To, message.Type, message.Content)

			// 1️⃣ 保存消息到数据库（带时间戳）
			now := time.Now()
			_, err := h.db.Exec(
				"INSERT INTO messages (sender_id, receiver_id, content, created_at) VALUES ($1, $2, $3, $4)",
				message.From, message.To, message.Content, now,
			)
			if err != nil {
				log.Printf("❌ Failed to save message to database: %v", err)
			} else {
				log.Printf("💾 Message saved: from=%d, to=%d", message.From, message.To)
			}

			// 2️⃣ 序列化消息
			messageJSON, err := json.Marshal(message)
			if err != nil {
				log.Printf("❌ Failed to marshal message: %v", err)
				continue
			}

			// 3️⃣ 发送给接收者（如果在线）
			receiverOnline := false
			if receiver, ok := h.clients[message.To]; ok {
				receiverOnline = true
				select {
				case receiver.send <- messageJSON:
					log.Printf("✅ Message delivered to receiver %d", message.To)
				default:
					// Channel 已满，关闭连接
					log.Printf("⚠️  Receiver %d's channel full, closing connection", message.To)
					close(receiver.send)
					delete(h.clients, message.To)
					receiverOnline = false
				}
			}

			if !receiverOnline {
				log.Printf("📭 Receiver %d is offline, message saved to DB only", message.To)
			}

			// 4️⃣ ⭐ 重要：回显给发送者（确保发送者能看到自己的消息）
			if sender, ok := h.clients[message.From]; ok {
				select {
				case sender.send <- messageJSON:
					log.Printf("✅ Message echoed to sender %d", message.From)
				default:
					log.Printf("⚠️  Sender %d's channel full", message.From)
				}
			} else {
				log.Printf("⚠️  Sender %d not found in clients (shouldn't happen)", message.From)
			}
		}
	}
}

// 辅助函数：获取当前在线用户 ID 列表（用于调试）
func (h *Hub) getOnlineUserIDs() []int64 {
	ids := make([]int64, 0, len(h.clients))
	for id := range h.clients {
		ids = append(ids, id)
	}
	return ids
}
