package com.example.focusflow.DTO;

import java.time.Instant;
import java.util.List;

public record StudyRoomResponse(
        Long id,
        String name,
        Long ownerId,
        String ownerName,
        Instant createdAt,
        Instant startTime,
        Integer studyDuration,
        Integer breakDuration,
        Integer maxCapacity,
        boolean active,
        long memberCount,
        List<StudyRoomMemberResponse> members,
        boolean joined) {
}
