package com.example.focusflow.DTO;

import java.time.Instant;

public record RoomChatMessageResponse(
        Long id,
        Long roomId,
        Long senderId,
        String senderName,
        String content,
        Instant createdAt) {
}
