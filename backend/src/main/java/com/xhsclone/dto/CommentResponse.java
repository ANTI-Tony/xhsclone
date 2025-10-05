package com.xhsclone.dto;

import com.xhsclone.model.Comment;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentResponse {
    private Long id;
    private String content;
    private AuthorDTO author;
    private LocalDateTime createdAt;

    public CommentResponse(Comment comment) {
        this.id = comment.getId();
        this.content = comment.getContent();
        this.author = new AuthorDTO(comment.getAuthor());
        this.createdAt = comment.getCreatedAt();
    }

    @Data
    public static class AuthorDTO {
        private Long id;
        private String username;
        private String avatarUrl;

        public AuthorDTO(com.xhsclone.model.User user) {
            this.id = user.getId();
            this.username = user.getUsername();
            this.avatarUrl = user.getAvatarUrl();
        }
    }
}