package com.example.focusflow.Engine;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Component;

import com.example.focusflow.DTO.DailyStudyTotal;

@Component
public class StudyStreakEngine {

    public int calculateStreak(List<DailyStudyTotal> dailyTotals) {

        Set<LocalDate> validDays = new HashSet<>();

        for (DailyStudyTotal day : dailyTotals) {
            if (day.totalMinutes() >= 5) {
                validDays.add(day.date().toLocalDate());
            }
        }

        int streak = 0;
        LocalDate current = LocalDate.now();

        while (validDays.contains(current)) {
            streak++;
            current = current.minusDays(1);
        }

        return streak;
    }

}
