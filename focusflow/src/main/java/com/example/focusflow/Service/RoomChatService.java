package com.example.focusflow.Service;

import java.security.Principal;
import java.time.Instant;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.focusflow.DTO.RoomChatMessageRequest;
import com.example.focusflow.DTO.RoomChatMessageResponse;
import com.example.focusflow.Model.ChatMessage;
import com.example.focusflow.Model.StudyRoom;
import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.ChatMessageRepository;

@Service
@Transactional
public class RoomChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final StudyRoomService studyRoomService;
    private final UserService userService;

    public RoomChatService(
            ChatMessageRepository chatMessageRepository,
            StudyRoomService studyRoomService,
            UserService userService) {
        this.chatMessageRepository = chatMessageRepository;
        this.studyRoomService = studyRoomService;
        this.userService = userService;
    }

    public List<RoomChatMessageResponse> getMessages(Long roomId, User requester) {
        StudyRoom room = studyRoomService.getRequiredActiveMemberRoom(roomId, requester.getId());

        return chatMessageRepository.findByRoom_IdOrderByCreatedAtAsc(room.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    public RoomChatMessageResponse sendMessage(Long roomId, RoomChatMessageRequest request, Principal principal) {
        User sender = resolveSender(request.senderId(), principal);
        StudyRoom room = studyRoomService.getRequiredActiveMemberRoom(roomId, sender.getId());

        if (!studyRoomService.isBreakPhase(room, Instant.now())) {
            throw new IllegalStateException("Chat is only available during break time.");
        }

        String content = normalizeContent(request.content());
        ChatMessage savedMessage = chatMessageRepository.save(new ChatMessage(room, sender, content, Instant.now()));

        return toResponse(savedMessage);
    }

    private User resolveSender(Long senderId, Principal principal) {
        if (principal != null && principal.getName() != null && !principal.getName().isBlank()) {
            User authenticatedUser = userService.getByProviderId(principal.getName());

            if (senderId != null && !authenticatedUser.getId().equals(senderId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Sender does not match authenticated user.");
            }

            return authenticatedUser;
        }

        if (senderId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sender id is required.");
        }

        return userService.getById(senderId);
    }

    private String normalizeContent(String content) {
        if (content == null || content.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message content is required.");
        }

        return content.trim();
    }

    private RoomChatMessageResponse toResponse(ChatMessage message) {
        return new RoomChatMessageResponse(
                message.getId(),
                message.getRoom().getId(),
                message.getSender().getId(),
                message.getSender().getName(),
                message.getContent(),
                message.getCreatedAt());
    }
}
