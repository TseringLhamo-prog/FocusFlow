package com.example.focusflow.Repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.focusflow.Model.TimerSettings;

public interface TimerSettingsRepository extends JpaRepository<TimerSettings, Long> {

    Optional<TimerSettings> findByUserId(Long userId);
}
