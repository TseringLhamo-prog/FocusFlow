package com.example.focusflow.DTO;

public record CreateStudyRoomRequest(
        String name,
        Integer studyDuration,
        Integer breakDuration,
        Integer maxCapacity) {
}
