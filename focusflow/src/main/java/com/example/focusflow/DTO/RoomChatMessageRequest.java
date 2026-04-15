package com.example.focusflow.DTO;

public record RoomChatMessageRequest(
        Long senderId,
        String content) {
}
