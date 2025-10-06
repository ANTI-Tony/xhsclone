package models

import "time"

type Message struct {
	ID         int64     `json:"id"`
	SenderID   int64     `json:"senderId"`
	ReceiverID int64     `json:"receiverId"`
	Content    string    `json:"content"`
	CreatedAt  time.Time `json:"createdAt"`
	Read       bool      `json:"read"`
}

type WSMessage struct {
	Type      string `json:"type"`
	To        int64  `json:"to"`
	Content   string `json:"content"`
	Timestamp string `json:"timestamp"`
}

type Conversation struct {
	UserID      int64     `json:"userId"`
	Username    string    `json:"username"`
	AvatarURL   string    `json:"avatarUrl"`
	LastMessage string    `json:"lastMessage"`
	LastTime    time.Time `json:"lastTime"`
	UnreadCount int       `json:"unreadCount"`
}
