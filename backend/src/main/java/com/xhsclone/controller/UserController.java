package com.xhsclone.controller;

import com.xhsclone.dto.UserResponse;
import com.xhsclone.model.Post;
import com.xhsclone.model.User;
import com.xhsclone.repository.PostRepository;
import com.xhsclone.repository.UserRepository;
import com.xhsclone.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PostRepository postRepository;

    // 获取当前用户信息
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(new UserResponse(user));
    }

    // 更新头像
    @PostMapping("/avatar")
    public ResponseEntity<UserResponse> updateAvatar(
            @RequestParam("avatar") MultipartFile avatar,
            @AuthenticationPrincipal User user
    ) {
        User updatedUser = userService.updateAvatar(user, avatar);
        return ResponseEntity.ok(new UserResponse(updatedUser));
    }

    // 更新个人资料
    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @RequestParam(value = "username", required = false) String username,
            @RequestParam(value = "bio", required = false) String bio,
            @AuthenticationPrincipal User user
    ) {
        User updatedUser = userService.updateProfile(user, username, bio);
        return ResponseEntity.ok(new UserResponse(updatedUser));
    }

    // 获取用户信息
    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserById(@PathVariable Long userId) {
        return userRepository.findById(userId)
                .map(user -> {
                    // 不返回密码
                    user.setPasswordHash(null);
                    return ResponseEntity.ok(user);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 获取用户的帖子列表
    @GetMapping("/{userId}/posts")
    public ResponseEntity<List<Post>> getUserPosts(@PathVariable Long userId) {
        List<Post> posts = postRepository.findByAuthorIdOrderByCreatedAtDesc(userId);
        return ResponseEntity.ok(posts);
    }
}