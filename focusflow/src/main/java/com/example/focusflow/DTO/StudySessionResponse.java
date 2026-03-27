package com.example.focusflow.DTO;

import java.time.LocalDateTime;

public record StudySessionResponse(
        Long id,
        Long userId,
        Long studyTypeId,
        String studyTypeName,
        Integer durationMinutes,
        String sessionType,
        LocalDateTime startTime,
        LocalDateTime endTime) {
}
