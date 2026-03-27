package com.example.focusflow.DTO;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record TimerSettingsDto(
        @NotNull @Valid TimerDuration studyTimer,
        @NotNull @Valid TimerDuration breakTimer,
        @NotNull @Valid TimerDuration longBreakTimer,
        @NotNull @Valid TimerInterval interval) {

    public record TimerDuration(
            @Min(1) int minutes,
            @Min(0) @Max(59) int seconds) {
    }

    public record TimerInterval(
            @Min(1) int numOfIntervalsForLongBreak,
            @Min(1) int numOfStudySessions) {
    }
}
