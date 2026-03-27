package com.example.focusflow.Service;

import java.time.LocalDate;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.focusflow.DTO.CreateStudySessionRequest;
import com.example.focusflow.Model.StudySession;
import com.example.focusflow.Model.StudyType;
import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.StudySessionRepository;
import com.example.focusflow.Repositories.StudyTypeRepository;
import com.example.focusflow.Repositories.UserRepository;

@Service
public class StudySessionService {

    private StudySessionRepository studySessionRepository;
    private UserRepository userRepository;
    private StudyTypeRepository studyTypeRepository;

    public StudySessionService(StudySessionRepository studySessionRepository, UserRepository userRepository,
            StudyTypeRepository studyTypeRepository) {
        this.studySessionRepository = studySessionRepository;
        this.userRepository = userRepository;
        this.studyTypeRepository = studyTypeRepository;
    }

    // ✅ START SESSION
    public StudySession startSession(Long userId, Long studyTypeId) {

        User user = getRequiredUser(userId);
        StudyType studyType = getRequiredStudyType(studyTypeId);

        if (!studyType.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Study type does not belong to the requested user.");
        }

        StudySession active = getActiveSession(user);

        if (active != null) {
            throw new RuntimeException("User already has an active session");
        }

        StudySession session = new StudySession(user, studyType, LocalDateTime.now());
        return studySessionRepository.save(session);
    }

    public StudySession createSession(CreateStudySessionRequest request) {
        User user = getRequiredUser(request.userId());
        StudyType studyType = getRequiredStudyType(request.studyTypeId());

        if (!studyType.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Study type does not belong to the requested user.");
        }

        LocalDateTime startTime = request.startTime();
        LocalDateTime endTime = request.endTime();

        if (startTime == null || endTime == null) {
            throw new RuntimeException("Session startTime and endTime are required.");
        }

        StudySession session = new StudySession();
        session.setUser(user);
        session.setStudyType(studyType);
        session.setSessionType(normalizeSessionType(request.sessionType()));
        session.setStartTime(startTime);
        session.setEndTime(endTime);
        session.setDurationMinutes(resolveDurationMinutes(request.durationMinutes(), startTime, endTime));

        return studySessionRepository.save(session);
    }

    // ✅ STOP SESSION (🔥 CORE LOGIC)
    public StudySession stopSession(Long sessionId) {
        StudySession session = getById(sessionId);

        // prevent stopping twice
        if (session.getEndTime() != null) {
            throw new RuntimeException("Session already ended");
        }

        session.setEndTime(LocalDateTime.now());

        // 🔥 calculate duration
        int minutes = (int) Duration
                .between(session.getStartTime(), session.getEndTime())
                .toMinutes();

        session.setDurationMinutes(Math.max(1, minutes));

        return studySessionRepository.save(session);
    }

    // ✅ GET BY ID
    public StudySession getById(Long id) {
        return studySessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session not found with id: " + id));
    }

    // ✅ GET ALL SESSIONS (not always needed)
    public List<StudySession> getAll() {
        return studySessionRepository.findAll();
    }

    // ✅ GET BY USER (🔥 IMPORTANT)
    public List<StudySession> getByUser(User user) {
        return studySessionRepository.findByUser(user);
    }

    public List<StudySession> getByUserId(Long userId) {
        return studySessionRepository.findByUserAndEndTimeIsNotNullOrderByStartTimeDesc(getRequiredUser(userId));
    }

    public List<StudySession> getByUserAndDate(Long userId, LocalDate date) {
        User user = getRequiredUser(userId);
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();

        return studySessionRepository.findByUserAndEndTimeIsNotNullAndStartTimeBetweenOrderByStartTimeAsc(
                user,
                startOfDay,
                endOfDay);
    }

    // ✅ GET ACTIVE SESSION (no endTime)
    public StudySession getActiveSession(User user) {
        return studySessionRepository
                .findByUserAndEndTimeIsNull(user)
                .orElse(null);
    }

    // ❗ DELETE (rarely used here)
    public void delete(Long id) {
        StudySession session = getById(id);
        studySessionRepository.delete(session);
    }

    private User getRequiredUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
    }

    private StudyType getRequiredStudyType(Long studyTypeId) {
        return studyTypeRepository.findById(studyTypeId)
                .orElseThrow(() -> new RuntimeException("StudyType not found with id: " + studyTypeId));
    }

    private String normalizeSessionType(String sessionType) {
        if (sessionType == null || sessionType.isBlank()) {
            return "study";
        }

        return sessionType.trim();
    }

    private int resolveDurationMinutes(Integer durationMinutes, LocalDateTime startTime, LocalDateTime endTime) {
        if (durationMinutes != null && durationMinutes > 0) {
            return durationMinutes;
        }

        long minutes = Duration.between(startTime, endTime).toMinutes();
        return (int) Math.max(1, minutes);
    }

}
