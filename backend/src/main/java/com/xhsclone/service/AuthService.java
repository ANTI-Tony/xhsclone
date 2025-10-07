package com.xhsclone.service;

import com.xhsclone.dto.AuthResponse;
import com.xhsclone.dto.LoginRequest;
import com.xhsclone.dto.RegisterRequest;
import com.xhsclone.dto.UserDTO;
import com.xhsclone.model.User;
import com.xhsclone.repository.UserRepository;
import com.xhsclone.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // 检查用户名是否已存在
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("用户名已存在");
        }

        // 检查邮箱是否已存在
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("邮箱已被注册");
        }

        // 创建新用户
        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        user = userRepository.save(user);

        // ⭐ 关键修改：传入 email 和 userId
        String token = jwtUtil.generateToken(user.getEmail(), user.getId());

        return new AuthResponse(token, new UserDTO(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        // 查找用户
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("邮箱或密码错误"));

        // 验证密码
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("邮箱或密码错误");
        }

        // ⭐ 关键修改：传入 email 和 userId
        String token = jwtUtil.generateToken(user.getEmail(), user.getId());

        return new AuthResponse(token, new UserDTO(user));
    }

    @Transactional(readOnly = true)
    public UserDTO getCurrentUser(User user) {
        if (user == null) {
            throw new RuntimeException("用户未登录");
        }
        return new UserDTO(user);
    }
}