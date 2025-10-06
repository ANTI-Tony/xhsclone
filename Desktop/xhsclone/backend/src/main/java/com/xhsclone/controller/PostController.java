package com.xhsclone.controller;

import com.xhsclone.dto.CommentRequest;
import com.xhsclone.dto.CommentResponse;
import com.xhsclone.dto.PostResponse;
import com.xhsclone.model.User;
import com.xhsclone.service.CommentService;
import com.xhsclone.service.LikeService;
import com.xhsclone.service.PostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final CommentService commentService;
    private final LikeService likeService;

    // 获取所有笔记
    @GetMapping
    public ResponseEntity<List<PostResponse>> getAllPosts() {
        return ResponseEntity.ok(postService.getAllPosts());
    }

    // 搜索笔记
    @GetMapping("/search")
    public ResponseEntity<List<PostResponse>> searchPosts(@RequestParam("q") String keyword) {
        return ResponseEntity.ok(postService.searchPosts(keyword));
    }

    // 获取单个笔记
    @GetMapping("/{id}")
    public ResponseEntity<PostResponse> getPost(@PathVariable Long id) {
        return ResponseEntity.ok(postService.getPost(id));
    }

    // 创建笔记
    @PostMapping
    public ResponseEntity<PostResponse> createPost(
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(postService.createPost(title, content, image, user));
    }

    // 删除笔记
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        postService.deletePost(id, user);
        return ResponseEntity.ok().build();
    }

    // 点赞笔记
    @PostMapping("/{id}/like")
    public ResponseEntity<Void> likePost(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        likeService.likePost(id, user);
        return ResponseEntity.ok().build();
    }

    // 取消点赞
    @DeleteMapping("/{id}/like")
    public ResponseEntity<Void> unlikePost(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        likeService.unlikePost(id, user);
        return ResponseEntity.ok().build();
    }

    // 获取点赞数
    @GetMapping("/{id}/likes")
    public ResponseEntity<Map<String, Integer>> getLikeCount(@PathVariable Long id) {
        int count = likeService.getLikeCount(id);
        return ResponseEntity.ok(Map.of("count", count));
    }

    // 添加评论
    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request,
            @AuthenticationPrincipal User user
    ) {
        return ResponseEntity.ok(commentService.addComment(id, request.getContent(), user));
    }

    // 获取评论列表
    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentResponse>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(commentService.getComments(id));
    }

    @GetMapping("/{id}/like/status")
    public ResponseEntity<Map<String, Boolean>> getLikeStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        boolean liked = likeService.isLiked(id, user);
        return ResponseEntity.ok(Map.of("liked", liked));
    }
}