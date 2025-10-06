package com.xhsclone.service;

import com.xhsclone.model.Like;
import com.xhsclone.model.Post;
import com.xhsclone.model.User;
import com.xhsclone.repository.LikeRepository;
import com.xhsclone.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class LikeService {

    private final LikeRepository likeRepository;
    private final PostRepository postRepository;

    @Transactional
    public void likePost(Long postId, User user) {
        // 检查是否已点赞
        if (likeRepository.existsByUserIdAndPostId(user.getId(), postId)) {
            throw new RuntimeException("已经点赞过了");
        }

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("笔记不存在"));

        Like like = new Like();
        like.setUser(user);
        like.setPost(post);

        likeRepository.save(like);
    }

    @Transactional
    public void unlikePost(Long postId, User user) {
        if (!likeRepository.existsByUserIdAndPostId(user.getId(), postId)) {
            throw new RuntimeException("还没有点赞");
        }

        likeRepository.deleteByUserIdAndPostId(user.getId(), postId);
    }

    @Transactional(readOnly = true)
    public int getLikeCount(Long postId) {
        return likeRepository.countByPostId(postId);
    }

    public boolean isLiked(Long postId, User user) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("笔记不存在"));
        return likeRepository.existsByUserAndPost(user, post);
    }
}