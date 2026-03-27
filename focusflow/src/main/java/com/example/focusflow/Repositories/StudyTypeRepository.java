package com.example.focusflow.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.focusflow.Model.StudyType;
import com.example.focusflow.Model.User;

@Repository
public interface StudyTypeRepository extends JpaRepository<StudyType, Long> {

    List<StudyType> findByUser(User user);

    List<StudyType> findByUserAndActiveTrue(User user);

}
