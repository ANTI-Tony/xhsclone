package com.xhsclone.dto;

import com.xhsclone.model.Post;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PostResponse {
    private Long id;
    private String title;
    private String content;
    private String imageUrl;
    private AuthorDTO author;
    private LocalDateTime createdAt;
    private int likeCount;
    private int commentCount;

    public PostResponse(Post post) {
        this.id = post.getId();
        this.title = post.getTitle();
        this.content = post.getContent();
        this.imageUrl = post.getImageUrl();
        this.author = new AuthorDTO(post.getAuthor());
        this.createdAt = post.getCreatedAt();
        this.likeCount = post.getLikeCount();
        this.commentCount = post.getCommentCount();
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