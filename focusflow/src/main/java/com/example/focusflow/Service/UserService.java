package com.example.focusflow.Service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.focusflow.DTO.DailyStudyTotal;
import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.StudySessionRepository;
import com.example.focusflow.Repositories.UserRepository;
import com.example.focusflow.Engine.StudyStreakEngine;

@Service
public class UserService {

    private final UserRepository userRepository;

    private final StudyStreakEngine studyStreakEngine;

    private final StudySessionRepository studySessionRepository;

    public UserService(UserRepository userRepository, StudySessionRepository studySessionRepository,
            StudyStreakEngine studyStreakEngine) {
        this.userRepository = userRepository;
        this.studySessionRepository = studySessionRepository;
        this.studyStreakEngine = studyStreakEngine;
    }

    public User getById(long id) {

        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User Does Not Exists"));

    }

    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User does not exist with email: " + email));
    }

    public User getByProviderId(String providerId) {
        return userRepository.findByProviderId(providerId)
                .orElseThrow(() -> new RuntimeException("User does not exist with provider id: " + providerId));
    }

    public User findOrCreateUser(String name, String email, String provider, String providerId) {

        return userRepository.findByEmail(email)
                .orElseGet(() -> {

                    User user = new User();
                    user.setName(name);
                    user.setEmail(email);
                    user.setProvider(provider);
                    user.setProviderId(providerId);
                    user.setCreatedAt(LocalDateTime.now());

                    return userRepository.save(user);
                });
    }

    // Get Study Streak
    public int calculateUserStudyStreak(Long userId) {

        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("no user"));

        List<DailyStudyTotal> dailyStudyMins = studySessionRepository.getDailyTotalsByUser(user);

        int streak = studyStreakEngine.calculateStreak(dailyStudyMins);

        return streak;

    }

}
