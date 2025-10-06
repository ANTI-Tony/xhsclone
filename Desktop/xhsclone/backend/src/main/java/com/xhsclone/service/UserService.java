package com.xhsclone.service;

import com.xhsclone.model.User;
import com.xhsclone.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final StorageService storageService;

    @Transactional
    public User updateAvatar(User user, MultipartFile avatar) {
        try {
            // 上传头像到 MinIO
            String avatarUrl = storageService.uploadImage(avatar);

            // 更新用户头像
            user.setAvatarUrl(avatarUrl);
            return userRepository.save(user);
        } catch (Exception e) {
            throw new RuntimeException("头像上传失败: " + e.getMessage());
        }
    }

    @Transactional
    public User updateProfile(User user, String username, String bio) {
        if (username != null && !username.trim().isEmpty()) {
            user.setUsername(username);
        }
        if (bio != null) {
            user.setBio(bio);
        }
        return userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("用户不存在"));
    }
}