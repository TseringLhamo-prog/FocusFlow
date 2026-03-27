package com.example.focusflow.DTO;

import java.sql.Date;

public record DailyStudyTotal(
        Date date,
        Long totalMinutes) {
}
