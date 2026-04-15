package com.example.focusflow.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.focusflow.Model.ChatMessage;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByRoom_IdOrderByCreatedAtAsc(Long roomId);

    long deleteByRoom_Id(Long roomId);
}
