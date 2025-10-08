package com.xhsclone.controller;

import com.xhsclone.dto.UserResponse;
import com.xhsclone.model.Post;
import com.xhsclone.model.User;
import com.xhsclone.repository.PostRepository;
import com.xhsclone.repository.UserRepository;
import com.xhsclone.service.FollowService;
import com.xhsclone.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final FollowService followService;

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(@AuthenticationPrincipal User user) {
        log.info("Getting current user: {}", user.getEmail());
        return ResponseEntity.ok(new UserResponse(user));
    }

    @PostMapping("/avatar")
    public ResponseEntity<UserResponse> updateAvatar(
            @RequestParam("avatar") MultipartFile avatar,
            @AuthenticationPrincipal User user
    ) {
        log.info("Updating avatar for user: {}", user.getEmail());
        try {
            User updatedUser = userService.updateAvatar(user, avatar);
            return ResponseEntity.ok(new UserResponse(updatedUser));
        } catch (Exception e) {
            log.error("Failed to update avatar", e);
            throw new RuntimeException("头像上传失败: " + e.getMessage());
        }
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @RequestParam(value = "username", required = false) String username,
            @RequestParam(value = "bio", required = false) String bio,
            @AuthenticationPrincipal User user
    ) {
        log.info("Updating profile for user: {}", user.getEmail());
        User updatedUser = userService.updateProfile(user, username, bio);
        return ResponseEntity.ok(new UserResponse(updatedUser));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserById(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> {
                    user.setPasswordHash(null);
                    return ResponseEntity.ok(user);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{userId}/posts")
    public ResponseEntity<List<Post>> getUserPosts(@PathVariable Long userId) {
        List<Post> posts = postRepository.findByAuthorIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(posts);
    }

    @PostMapping("/{userId}/follow")
    public ResponseEntity<Map<String, Object>> toggleFollow(
            @PathVariable Long userId,
            @AuthenticationPrincipal User user
    ) {
        log.info("Toggle follow: user={}, target={}", user.getId(), userId);

        try {
            boolean isFollowing = followService.toggleFollow(user.getId(), userId);

            Map<String, Object> response = new HashMap<>();
            response.put("isFollowing", isFollowing);
            response.put("message", isFollowing ? "关注成功" : "取消关注");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Failed to toggle follow", e);
            throw new RuntimeException(e.getMessage());
        }
    }

    @GetMapping("/{userId}/is-following")
    public ResponseEntity<Map<String, Boolean>> isFollowing(
            @PathVariable Long userId,
            @AuthenticationPrincipal User user
    ) {
        boolean isFollowing = followService.isFollowing(user.getId(), userId);

        Map<String, Boolean> response = new HashMap<>();
        response.put("isFollowing", isFollowing);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{userId}/follow-stats")
    public ResponseEntity<Map<String, Long>> getFollowStats(@PathVariable Long userId) {
        long followingCount = followService.getFollowingCount(userId);
        long followerCount = followService.getFollowerCount(userId);

        Map<String, Long> stats = new HashMap<>();
        stats.put("followingCount", followingCount);
        stats.put("followerCount", followerCount);

        return ResponseEntity.ok(stats);
    }
}