package com.example.focusflow.Repositories;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.focusflow.Model.StudyRoom;

import jakarta.persistence.LockModeType;

public interface StudyRoomRepository extends JpaRepository<StudyRoom, Long> {

    @Query("select room from StudyRoom room join fetch room.owner where room.active = true order by room.createdAt desc")
    List<StudyRoom> findAllActiveRooms();

    @Query("select room from StudyRoom room join fetch room.owner where room.id = :roomId")
    Optional<StudyRoom> findByIdWithOwner(@Param("roomId") Long roomId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select room from StudyRoom room join fetch room.owner where room.id = :roomId")
    Optional<StudyRoom> findForUpdateById(@Param("roomId") Long roomId);

    List<StudyRoom> findByActiveFalseAndInactiveAtBefore(Instant cutoff);
}
