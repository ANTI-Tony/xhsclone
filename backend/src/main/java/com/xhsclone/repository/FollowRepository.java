package com.xhsclone.repository;

import com.xhsclone.model.Follow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FollowRepository extends JpaRepository<Follow, Long> {

    // 检查是否已关注
    boolean existsByFollowerIdAndFollowingId(Long followerId, Long followingId);

    // 查找关注关系
    Optional<Follow> findByFollowerIdAndFollowingId(Long followerId, Long followingId);

    // 获取关注列表
    List<Follow> findByFollowerId(Long followerId);

    // 获取粉丝列表
    List<Follow> findByFollowingId(Long followingId);

    // 统计关注数
    long countByFollowerId(Long followerId);

    // 统计粉丝数
    long countByFollowingId(Long followingId);

    // 删除关注关系
    void deleteByFollowerIdAndFollowingId(Long followerId, Long followingId);
}