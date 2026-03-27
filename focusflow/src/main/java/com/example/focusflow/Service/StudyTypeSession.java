package com.example.focusflow.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.focusflow.Model.StudyType;
import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.StudyTypeRepository;

@Service
public class StudyTypeSession {

    private final StudyTypeRepository studyTypeRepository;

    public StudyTypeSession(StudyTypeRepository studyTypeRepository) {
        this.studyTypeRepository = studyTypeRepository;
    }

    // ✅ CREATE
    public StudyType create(String name, User user) {
        StudyType studyType = new StudyType(name, user);
        return studyTypeRepository.save(studyType);
    }

    // ✅ READ ALL (optionally filter active)
    public List<StudyType> getAll() {
        return studyTypeRepository.findAll();
    }

    // ✅ READ ALL (optionally filter active)
    public List<StudyType> getAllActive(User user) {
        return studyTypeRepository.findByUserAndActiveTrue(user);
    }

    // ✅ READ BY USER (🔥 IMPORTANT for your app)
    public List<StudyType> getByUser(User user) {
        return studyTypeRepository.findByUser(user);
    }

    // ✅ READ BY ID
    public StudyType getById(Long id) {
        return studyTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("StudyType not found with id: " + id));
    }

    // ✅ UPDATE
    public StudyType update(Long id, String name) {
        StudyType existing = getById(id);

        if (name != null && existing.getActive() == true) {
            existing.setName(name);
        }

        return studyTypeRepository.save(existing);
    }

    // ✅ SOFT DELETE (🔥 BEST PRACTICE FOR YOUR DESIGN)
    public StudyType deactivate(Long id) {
        StudyType existing = getById(id);
        existing.setActive(false);
        return studyTypeRepository.save(existing);
    }

    public StudyType setActive(Long id, boolean active) {
        StudyType existing = getById(id);
        existing.setActive(active);
        return studyTypeRepository.save(existing);
    }

}
