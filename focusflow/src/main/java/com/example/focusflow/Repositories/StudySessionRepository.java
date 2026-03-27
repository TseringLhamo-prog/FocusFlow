package com.example.focusflow.Repositories;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.focusflow.DTO.DailyStudyTotal;
import com.example.focusflow.Model.StudySession;
import com.example.focusflow.Model.User;

@Repository
public interface StudySessionRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByUser(User user);

    List<StudySession> findByUserAndEndTimeIsNotNullOrderByStartTimeDesc(User user);

    List<StudySession> findByUserAndEndTimeIsNotNullAndStartTimeBetweenOrderByStartTimeAsc(
            User user,
            LocalDateTime startTime,
            LocalDateTime endTime);

    Optional<StudySession> findByUserAndEndTimeIsNull(User user);

    @Query("""
                SELECT new com.example.focusflow.DTO.DailyStudyTotal(
                    DATE(s.startTime),
                    SUM(s.durationMinutes)
                )
                FROM StudySession s
                WHERE s.user = :user
                  AND s.endTime IS NOT NULL
                  AND s.sessionType = 'study'
                GROUP BY DATE(s.startTime)
                ORDER BY DATE(s.startTime) DESC
            """)
    List<DailyStudyTotal> getDailyTotalsByUser(User user);

}
