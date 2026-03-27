package com.example.focusflow.Service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.example.focusflow.DTO.TimerSettingsDto;
import com.example.focusflow.Model.TimerSettings;
import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.TimerSettingsRepository;

@Service
public class TimerSettingsService {

    private static final int DEFAULT_STUDY_MINUTES = 25;
    private static final int DEFAULT_BREAK_MINUTES = 5;
    private static final int DEFAULT_LONG_BREAK_MINUTES = 15;
    private static final int DEFAULT_INTERVALS_FOR_LONG_BREAK = 4;
    private static final int DEFAULT_NUM_OF_STUDY_SESSIONS = 12;

    private final TimerSettingsRepository timerSettingsRepository;
    private final UserService userService;

    public TimerSettingsService(TimerSettingsRepository timerSettingsRepository, UserService userService) {
        this.timerSettingsRepository = timerSettingsRepository;
        this.userService = userService;
    }

    public TimerSettingsDto getSettingsForUser(String email) {
        User user = userService.getByEmail(email);
        TimerSettings settings = timerSettingsRepository.findByUserId(user.getId())
                .orElseGet(() -> timerSettingsRepository.save(createDefaultSettings(user)));

        return toDto(settings);
    }

    public TimerSettingsDto saveSettingsForUser(String email, TimerSettingsDto timerSettingsDto) {
        User user = userService.getByEmail(email);
        TimerSettings settings = timerSettingsRepository.findByUserId(user.getId())
                .orElseGet(() -> createDefaultSettings(user));

        settings.setStudyMinutes(timerSettingsDto.studyTimer().minutes());
        settings.setStudySeconds(timerSettingsDto.studyTimer().seconds());
        settings.setBreakMinutes(timerSettingsDto.breakTimer().minutes());
        settings.setBreakSeconds(timerSettingsDto.breakTimer().seconds());
        settings.setLongBreakMinutes(timerSettingsDto.longBreakTimer().minutes());
        settings.setLongBreakSeconds(timerSettingsDto.longBreakTimer().seconds());
        settings.setNumOfIntervalsForLongBreak(timerSettingsDto.interval().numOfIntervalsForLongBreak());
        settings.setNumOfStudySessions(timerSettingsDto.interval().numOfStudySessions());
        settings.setUpdatedAt(LocalDateTime.now());

        return toDto(timerSettingsRepository.save(settings));
    }

    private TimerSettings createDefaultSettings(User user) {
        TimerSettings settings = new TimerSettings();
        settings.setUser(user);
        settings.setStudyMinutes(DEFAULT_STUDY_MINUTES);
        settings.setStudySeconds(0);
        settings.setBreakMinutes(DEFAULT_BREAK_MINUTES);
        settings.setBreakSeconds(0);
        settings.setLongBreakMinutes(DEFAULT_LONG_BREAK_MINUTES);
        settings.setLongBreakSeconds(0);
        settings.setNumOfIntervalsForLongBreak(DEFAULT_INTERVALS_FOR_LONG_BREAK);
        settings.setNumOfStudySessions(DEFAULT_NUM_OF_STUDY_SESSIONS);
        settings.setUpdatedAt(LocalDateTime.now());
        return settings;
    }

    private TimerSettingsDto toDto(TimerSettings settings) {
        return new TimerSettingsDto(
                new TimerSettingsDto.TimerDuration(settings.getStudyMinutes(), settings.getStudySeconds()),
                new TimerSettingsDto.TimerDuration(settings.getBreakMinutes(), settings.getBreakSeconds()),
                new TimerSettingsDto.TimerDuration(settings.getLongBreakMinutes(), settings.getLongBreakSeconds()),
                new TimerSettingsDto.TimerInterval(
                        settings.getNumOfIntervalsForLongBreak(),
                        settings.getNumOfStudySessions()));
    }
}
