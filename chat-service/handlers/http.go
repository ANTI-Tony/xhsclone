package handlers

import (
	"chat-service/models"
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"strconv"
)

func GetConversations(db *sql.DB, w http.ResponseWriter, r *http.Request) {
	userIDValue := r.Context().Value("userId")
	if userIDValue == nil {
		log.Println("❌ No userId in context for conversations")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	userID, ok := userIDValue.(int64)
	if !ok {
		log.Printf("❌ Invalid userId type: %T", userIDValue)
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	log.Printf("📋 Getting conversations for user: %d", userID)

	query := `
        SELECT DISTINCT ON (other_user_id) 
            other_user_id,
            u.username,
            u.avatar_url,
            m.content as last_message,
            m.created_at as last_time,
            (SELECT COUNT(*) FROM messages 
             WHERE receiver_id = $1 AND sender_id = other_user_id AND read = false) as unread_count
        FROM (
            SELECT CASE 
                WHEN sender_id = $1 THEN receiver_id 
                ELSE sender_id 
            END as other_user_id,
            id, content, created_at
            FROM messages 
            WHERE sender_id = $1 OR receiver_id = $1
        ) m
        JOIN users u ON u.id = m.other_user_id
        ORDER BY other_user_id, m.created_at DESC
    `

	rows, err := db.Query(query, userID)
	if err != nil {
		log.Printf("❌ Error querying conversations: %v", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var conversations []models.Conversation
	for rows.Next() {
		var conv models.Conversation
		err := rows.Scan(&conv.UserID, &conv.Username, &conv.AvatarURL,
			&conv.LastMessage, &conv.LastTime, &conv.UnreadCount)
		if err != nil {
			log.Printf("⚠️  Error scanning conversation: %v", err)
			continue
		}
		conversations = append(conversations, conv)
	}

	// ⭐ 返回空数组而不是 null
	if conversations == nil {
		conversations = []models.Conversation{}
	}

	log.Printf("✅ Found %d conversations for user %d", len(conversations), userID)

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(conversations)
}

func GetMessages(db *sql.DB, w http.ResponseWriter, r *http.Request) {
	// ✅ 修改：使用 "userId" (小写 d)，不是 "userID"
	userIDValue := r.Context().Value("userId")
	if userIDValue == nil {
		log.Println("❌ No userId in context for messages")
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	userID, ok := userIDValue.(int64)
	if !ok {
		log.Printf("❌ Invalid userId type: %T", userIDValue)
		http.Error(w, "Invalid user ID", http.StatusBadRequest)
		return
	}

	otherUserIDStr := r.URL.Query().Get("userId")
	if otherUserIDStr == "" {
		log.Println("❌ Missing userId parameter")
		http.Error(w, "Missing userId parameter", http.StatusBadRequest)
		return
	}

	otherUserID, err := strconv.ParseInt(otherUserIDStr, 10, 64)
	if err != nil {
		log.Printf("❌ Invalid userId parameter: %v", err)
		http.Error(w, "Invalid userId parameter", http.StatusBadRequest)
		return
	}

	log.Printf("💬 Getting messages between user %d and user %d", userID, otherUserID)

	query := `
        SELECT id, sender_id, receiver_id, content, created_at, read
        FROM messages
        WHERE (sender_id = $1 AND receiver_id = $2) 
           OR (sender_id = $2 AND receiver_id = $1)
        ORDER BY created_at ASC
    `

	rows, err := db.Query(query, userID, otherUserID)
	if err != nil {
		log.Printf("❌ Error querying messages: %v", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	var messages []models.Message
	for rows.Next() {
		var msg models.Message
		err := rows.Scan(&msg.ID, &msg.SenderID, &msg.ReceiverID,
			&msg.Content, &msg.CreatedAt, &msg.Read)
		if err != nil {
			log.Printf("⚠️  Error scanning message: %v", err)
			continue
		}
		messages = append(messages, msg)
	}

	// ⭐ 返回空数组而不是 null
	if messages == nil {
		messages = []models.Message{}
	}

	log.Printf("✅ Found %d messages between user %d and user %d", len(messages), userID, otherUserID)

	// 标记消息为已读
	result, err := db.Exec(
		"UPDATE messages SET read = true WHERE receiver_id = $1 AND sender_id = $2",
		userID, otherUserID,
	)
	if err != nil {
		log.Printf("⚠️  Error marking messages as read: %v", err)
	} else {
		rowsAffected, _ := result.RowsAffected()
		if rowsAffected > 0 {
			log.Printf("✅ Marked %d messages as read", rowsAffected)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(messages)
}
