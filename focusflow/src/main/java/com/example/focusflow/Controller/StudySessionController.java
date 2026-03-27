package com.example.focusflow.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.focusflow.DTO.CreateStudySessionRequest;
import com.example.focusflow.DTO.StudySessionResponse;
import com.example.focusflow.DTO.StartRessionRequest;
import com.example.focusflow.Model.StudySession;
import com.example.focusflow.Service.StudySessionService;

import java.time.LocalDate;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.format.annotation.DateTimeFormat;

@RestController
@RequestMapping({ "/api/sessions", "/sessions" })
public class StudySessionController {

    private final StudySessionService studySessionService;

    public StudySessionController(StudySessionService studySessionService) {
        this.studySessionService = studySessionService;
    }

    @PostMapping
    public StudySessionResponse createSession(@RequestBody CreateStudySessionRequest request) {
        return toResponse(studySessionService.createSession(request));
    }

    @PostMapping("/start")
    public StudySessionResponse startSession(
            @RequestBody StartRessionRequest request) {

        return toResponse(studySessionService.startSession(
                request.userId(),
                request.studyTypeId()));
    }

    // ✅ STOP SESSION
    @PostMapping("/{id}/stop")
    public StudySessionResponse stopSession(@PathVariable Long id) {
        return toResponse(studySessionService.stopSession(id));
    }

    @GetMapping("/user/{userId}")
    public List<StudySessionResponse> getSessionsByUser(
            @PathVariable Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        List<StudySession> sessions = date == null
                ? studySessionService.getByUserId(userId)
                : studySessionService.getByUserAndDate(userId, date);

        return sessions.stream()
                .map(this::toResponse)
                .toList();
    }

    // ❗ DELETE (optional)
    @DeleteMapping("/{id}")
    public void deleteSession(@PathVariable Long id) {
        studySessionService.delete(id);
    }

    private StudySessionResponse toResponse(StudySession session) {
        return new StudySessionResponse(
                session.getId(),
                session.getUser().getId(),
                session.getStudyType().getId(),
                session.getStudyType().getName(),
                session.getDurationMinutes(),
                session.getSessionType(),
                session.getStartTime(),
                session.getEndTime());
    }
}
