package handlers

import (
	"chat-service/models"
	"encoding/json"
	"log"
	"time"

	"github.com/gorilla/websocket"
)

const (
	writeWait      = 10 * time.Second
	pongWait       = 60 * time.Second
	pingPeriod     = (pongWait * 9) / 10
	maxMessageSize = 512
)

// ⭐ 删除了重复的 upgrader 定义，它已经在 websocket.go 中定义

type Client struct {
	hub    *Hub
	conn   *websocket.Conn
	send   chan []byte
	userID int64
}

func (c *Client) readPump() {
	defer func() {
		log.Printf("🔌 Client %d disconnecting", c.userID)
		c.hub.unregister <- c
		c.conn.Close()
	}()

	c.conn.SetReadLimit(maxMessageSize)
	c.conn.SetReadDeadline(time.Now().Add(pongWait))
	c.conn.SetPongHandler(func(string) error {
		c.conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})

	log.Printf("📖 Starting read pump for user %d", c.userID)

	for {
		_, message, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("❌ Unexpected close error for user %d: %v", c.userID, err)
			} else {
				log.Printf("📪 Connection closed for user %d: %v", c.userID, err)
			}
			break
		}

		log.Printf("📩 Received raw message from user %d: %s", c.userID, string(message))

		var msg models.WSMessage
		if err := json.Unmarshal(message, &msg); err != nil {
			log.Printf("❌ Error unmarshaling message from user %d: %v", c.userID, err)
			continue
		}

		log.Printf("📨 Parsed message from user %d: type=%s, to=%d, content=%s",
			c.userID, msg.Type, msg.To, msg.Content)

		// 构建带发送者信息的广播消息
		broadcastMsg := BroadcastMessage{
			From:      c.userID,
			To:        msg.To,
			Content:   msg.Content,
			Type:      msg.Type,
			Timestamp: time.Now().Format(time.RFC3339),
		}

		// 发送到 hub 进行广播
		c.hub.broadcast <- broadcastMsg
		log.Printf("📤 Message queued for broadcast: from=%d, to=%d", c.userID, msg.To)
	}
}

func (c *Client) writePump() {
	ticker := time.NewTicker(pingPeriod)
	defer func() {
		ticker.Stop()
		c.conn.Close()
		log.Printf("✍️ Write pump stopped for user %d", c.userID)
	}()

	log.Printf("✍️ Starting write pump for user %d", c.userID)

	for {
		select {
		case message, ok := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if !ok {
				// Hub 关闭了 channel
				log.Printf("❌ Send channel closed for user %d", c.userID)
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			w, err := c.conn.NextWriter(websocket.TextMessage)
			if err != nil {
				log.Printf("❌ Error getting writer for user %d: %v", c.userID, err)
				return
			}

			w.Write(message)
			log.Printf("📮 Sent message to user %d: %s", c.userID, string(message))

			if err := w.Close(); err != nil {
				log.Printf("❌ Error closing writer for user %d: %v", c.userID, err)
				return
			}

		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(writeWait))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				log.Printf("❌ Ping failed for user %d: %v", c.userID, err)
				return
			}
			// 不需要记录每次 ping，太多日志
			// log.Printf("🏓 Ping sent to user %d", c.userID)
		}
	}
}
