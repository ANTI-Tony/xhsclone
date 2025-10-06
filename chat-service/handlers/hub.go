package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
)

type Hub struct {
	clients    map[int64]*Client
	broadcast  chan BroadcastMessage // 改用 BroadcastMessage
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
		broadcast:  make(chan BroadcastMessage), // 改用 BroadcastMessage
		register:   make(chan *Client),
		unregister: make(chan *Client),
		clients:    make(map[int64]*Client),
		db:         db,
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.register:
			h.clients[client.userID] = client
			log.Printf("Client %d connected, total clients: %d", client.userID, len(h.clients))

		case client := <-h.unregister:
			if _, ok := h.clients[client.userID]; ok {
				delete(h.clients, client.userID)
				close(client.send)
				log.Printf("Client %d disconnected, total clients: %d", client.userID, len(h.clients))
			}

		case message := <-h.broadcast:
			// 保存消息到数据库
			_, err := h.db.Exec(
				"INSERT INTO messages (sender_id, receiver_id, content) VALUES ($1, $2, $3)",
				message.From, message.To, message.Content,
			)
			if err != nil {
				log.Println("Error saving message:", err)
			}

			// 发送给接收者
			if client, ok := h.clients[message.To]; ok {
				data, _ := json.Marshal(message)
				select {
				case client.send <- data:
					log.Printf("Message sent from %d to %d", message.From, message.To)
				default:
					close(client.send)
					delete(h.clients, client.userID)
				}
			}
		}
	}
}
