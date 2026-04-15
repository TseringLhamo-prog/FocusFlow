package com.example.focusflow.Repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.focusflow.Model.RoomMember;

public interface RoomMemberRepository extends JpaRepository<RoomMember, Long> {

    boolean existsByRoom_IdAndUser_Id(Long roomId, Long userId);

    long countByRoom_Id(Long roomId);

    Optional<RoomMember> findByRoom_IdAndUser_Id(Long roomId, Long userId);

    @Query("""
            select membership
            from RoomMember membership
            join fetch membership.user
            where membership.room.id = :roomId
            order by membership.joinedAt asc
            """)
    List<RoomMember> findByRoom_IdOrderByJoinedAtAsc(@Param("roomId") Long roomId);

    long deleteByRoom_Id(Long roomId);
}
