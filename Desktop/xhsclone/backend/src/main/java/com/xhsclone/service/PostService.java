package com.xhsclone.service;

import com.xhsclone.dto.PostResponse;
import com.xhsclone.model.Post;
import com.xhsclone.model.User;
import com.xhsclone.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final StorageService storageService;

    @Transactional
    public PostResponse createPost(String title, String content, MultipartFile image, User author) {
        Post post = new Post();
        post.setTitle(title);
        post.setContent(content);
        post.setAuthor(author);

        // 如果有图片，上传到 MinIO
        if (image != null && !image.isEmpty()) {
            try {
                String imageUrl = storageService.uploadImage(image);
                post.setImageUrl(imageUrl);
            } catch (Exception e) {
                throw new RuntimeException("图片上传失败: " + e.getMessage());
            }
        }

        post = postRepository.save(post);
        return new PostResponse(post);
    }

    @Transactional(readOnly = true)
    public List<PostResponse> getAllPosts() {
        return postRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(PostResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PostResponse getPost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("笔记不存在"));
        return new PostResponse(post);
    }

    @Transactional
    public void deletePost(Long id, User user) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("笔记不存在"));

        // 检查权限：只有作者可以删除
        if (!post.getAuthor().getId().equals(user.getId())) {
            throw new RuntimeException("无权删除此笔记");
        }

        postRepository.delete(post);
    }

    @Transactional(readOnly = true)
    public List<PostResponse> searchPosts(String keyword) {
        return postRepository.findByTitleContainingOrContentContainingOrderByCreatedAtDesc(keyword, keyword)
                .stream()
                .map(PostResponse::new)
                .collect(Collectors.toList());
    }
}