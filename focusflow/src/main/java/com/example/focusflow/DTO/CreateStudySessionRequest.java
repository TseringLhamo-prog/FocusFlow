package com.example.focusflow.DTO;

import java.time.LocalDateTime;

public record CreateStudySessionRequest(
        Long userId,
        Long studyTypeId,
        Integer durationMinutes,
        String sessionType,
        LocalDateTime startTime,
        LocalDateTime endTime) {
}
