package com.example.focusflow.DTO;

import java.time.Instant;

public record StudyRoomMemberResponse(
        Long userId,
        String name,
        Instant joinedAt) {
}
