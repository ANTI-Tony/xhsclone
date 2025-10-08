package com.xhsclone.service;

import com.xhsclone.model.Follow;
import com.xhsclone.repository.FollowRepository;
import com.xhsclone.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class FollowService {

    private final FollowRepository followRepository;
    private final UserRepository userRepository;

    /**
     * 切换关注状态
     */
    @Transactional
    public boolean toggleFollow(Long followerId, Long followingId) {
        log.info("Toggling follow: follower={}, following={}", followerId, followingId);

        // 不能关注自己
        if (followerId.equals(followingId)) {
            throw new RuntimeException("不能关注自己");
        }

        // 检查被关注用户是否存在
        if (!userRepository.existsById(followingId)) {
            throw new RuntimeException("用户不存在");
        }

        // 检查是否已关注
        boolean isFollowing = followRepository.existsByFollowerIdAndFollowingId(followerId, followingId);

        if (isFollowing) {
            // 已关注，取消关注
            followRepository.deleteByFollowerIdAndFollowingId(followerId, followingId);
            log.info("Unfollowed: follower={}, following={}", followerId, followingId);
            return false;
        } else {
            // 未关注，添加关注
            Follow follow = new Follow();
            follow.setFollowerId(followerId);
            follow.setFollowingId(followingId);
            followRepository.save(follow);
            log.info("Followed: follower={}, following={}", followerId, followingId);
            return true;
        }
    }

    /**
     * 检查是否已关注
     */
    public boolean isFollowing(Long followerId, Long followingId) {
        return followRepository.existsByFollowerIdAndFollowingId(followerId, followingId);
    }

    /**
     * 获取关注数
     */
    public long getFollowingCount(Long userId) {
        return followRepository.countByFollowerId(userId);
    }

    /**
     * 获取粉丝数
     */
    public long getFollowerCount(Long userId) {
        return followRepository.countByFollowingId(userId);
    }
}