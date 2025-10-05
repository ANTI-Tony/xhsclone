package com.xhsclone.controller;

import com.xhsclone.dto.UserResponse;
import com.xhsclone.model.User;
import com.xhsclone.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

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
}