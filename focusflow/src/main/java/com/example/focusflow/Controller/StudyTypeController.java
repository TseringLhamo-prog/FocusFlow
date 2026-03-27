package com.example.focusflow.Controller;

import org.springframework.web.bind.annotation.RestController;

import com.example.focusflow.DTO.CreateStudyTypeRequest;
import com.example.focusflow.Model.StudyType;
import com.example.focusflow.Model.User;
import com.example.focusflow.Service.StudySessionService;
import com.example.focusflow.Service.StudyTypeSession;
import com.example.focusflow.Service.UserService;
import java.util.List;
import java.util.concurrent.atomic.LongAdder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/studyTypes")
public class StudyTypeController {

    private final StudyTypeSession studyTypeSession;
    private final UserService userService;

    public StudyTypeController(StudyTypeSession studyTypeSession, UserService userService) {
        this.studyTypeSession = studyTypeSession;
        this.userService = userService;
    }

    // ✅ GET ALL
    @GetMapping
    public List<StudyType> getAllStudyTypes() {
        return studyTypeSession.getAll();
    }

    // ✅ GET BY ID
    @GetMapping("/{id}")
    public StudyType getStudyTypeById(@PathVariable Long id) {
        return studyTypeSession.getById(id);
    }

    // ✅ GET BY USER
    @GetMapping("/user/{userId}")
    public List<StudyType> getStudyTypesByUser(@PathVariable Long userId) {
        User user = userService.getById(userId);
        return studyTypeSession.getByUser(user);
    }

    // ✅ GET ACTIVE STUDY TYPES BY USER
    @GetMapping("/user/{userId}/active")
    public List<StudyType> getActiveStudyTypesByUser(@PathVariable Long userId) {
        User user = userService.getById(userId);
        return studyTypeSession.getAllActive(user);
    }

    // ✅ CREATE
    @PostMapping
    public StudyType createStudyType(@RequestBody CreateStudyTypeRequest request) {
        User user = userService.getById(request.userId());
        return studyTypeSession.create(request.name(), user);
    }

    // ✅ UPDATE
    @PutMapping("/{id}")
    public StudyType updateStudyType(@PathVariable Long id, @RequestParam String name) {
        return studyTypeSession.update(id, name);
    }

    // ✅ DELETE (soft)
    @DeleteMapping("/{id}")
    public void deactivateStudyType(@PathVariable Long id) {
        studyTypeSession.deactivate(id);
    }

}