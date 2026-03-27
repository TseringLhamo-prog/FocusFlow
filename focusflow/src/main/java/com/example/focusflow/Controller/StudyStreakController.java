package com.example.focusflow.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.focusflow.DTO.StudyStreakDto;
import com.example.focusflow.Service.UserService;

@RestController
@RequestMapping({ "/api/streak", "/streak" })
public class StudyStreakController {

    private final UserService userService;

    public StudyStreakController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{userId}")
    public StudyStreakDto getStudyStreak(@PathVariable Long userId) {
        return new StudyStreakDto(userService.calculateUserStudyStreak(userId));
    }
}
