package com.example.focusflow.DTO;

import java.time.Instant;

public record RoomTimerResponse(
        Instant startTime,
        Integer studyDuration,
        Integer breakDuration) {
}
