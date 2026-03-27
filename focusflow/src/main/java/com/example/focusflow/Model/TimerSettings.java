package com.example.focusflow.Model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "timer_settings")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class TimerSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "study_minutes", nullable = false)
    private int studyMinutes;

    @Column(name = "study_seconds", nullable = false)
    private int studySeconds;

    @Column(name = "break_minutes", nullable = false)
    private int breakMinutes;

    @Column(name = "break_seconds", nullable = false)
    private int breakSeconds;

    @Column(name = "long_break_minutes", nullable = false)
    private int longBreakMinutes;

    @Column(name = "long_break_seconds", nullable = false)
    private int longBreakSeconds;

    @Column(name = "num_of_intervals_for_long_break", nullable = false)
    private int numOfIntervalsForLongBreak;

    @Column(name = "num_of_study_sessions", nullable = false)
    private int numOfStudySessions;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
