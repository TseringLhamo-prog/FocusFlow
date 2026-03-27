package com.example.focusflow.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

import java.util.Optional;
import org.springframework.stereotype.Service;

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

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        StudyType studyType = studyTypeRepository.findById(studyTypeId)
                .orElseThrow(() -> new RuntimeException("StudyType not found with id: " + studyTypeId));

        StudySession active = getActiveSession(user);

        if (active != null) {
            throw new RuntimeException("User already has an active session");
        }

        StudySession session = new StudySession(user, studyType, LocalDateTime.now());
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

        session.setDurationMinutes(minutes);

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

}
