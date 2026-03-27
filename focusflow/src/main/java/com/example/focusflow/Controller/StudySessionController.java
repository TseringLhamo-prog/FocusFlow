package com.example.focusflow.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.focusflow.DTO.StartRessionRequest;
import com.example.focusflow.Model.StudySession;
import com.example.focusflow.Model.User;
import com.example.focusflow.Service.StudySessionService;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@RestController
@RequestMapping("/api/sessions")
public class StudySessionController {

    private final StudySessionService studySessionService;

    public StudySessionController(StudySessionService studySessionService) {
        this.studySessionService = studySessionService;
    }

    // ✅ START SESSION
    @PostMapping("/start")
    public StudySession startSession(
            @RequestBody StartRessionRequest request) {

        return studySessionService.startSession(
                request.userId(),
                request.studyTypeId());
    }

    // ✅ STOP SESSION
    @PostMapping("/{id}/stop")
    public StudySession stopSession(@PathVariable Long id) {
        return studySessionService.stopSession(id);
    }

    // ✅ GET ALL SESSIONS FOR USER
    @GetMapping("/user")
    public List<StudySession> getSessionsByUser(@RequestBody User user) {
        return studySessionService.getByUser(user);
    }

    // ✅ GET ACTIVE SESSION
    @GetMapping("/active")
    public StudySession getActiveSession(@RequestBody User user) {
        return studySessionService.getActiveSession(user);
    }

    // ❗ DELETE (optional)
    @DeleteMapping("/{id}")
    public void deleteSession(@PathVariable Long id) {
        studySessionService.delete(id);
    }

}
