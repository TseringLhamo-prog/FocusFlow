package com.example.focusflow.Controller.GroupChat;

import java.security.Principal;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

import com.example.focusflow.DTO.RoomChatMessageRequest;
import com.example.focusflow.DTO.RoomChatMessageResponse;
import com.example.focusflow.Service.RoomChatService;

@Controller
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final RoomChatService roomChatService;

    public ChatController(SimpMessagingTemplate messagingTemplate, RoomChatService roomChatService) {
        this.messagingTemplate = messagingTemplate;
        this.roomChatService = roomChatService;
    }

    @MessageMapping("/rooms/{roomId}/chat")
    public void sendMessage(
            @DestinationVariable Long roomId,
            @Payload RoomChatMessageRequest chatMessage,
            Principal principal) {
        RoomChatMessageResponse savedMessage = roomChatService.sendMessage(roomId, chatMessage, principal);
        messagingTemplate.convertAndSend("/topic/room/" + roomId, savedMessage);
    }

    @MessageMapping("/rooms/{roomId}/join")
    public void joinRoom(
            @DestinationVariable Long roomId,
            SimpMessageHeaderAccessor headerAccessor) {
        if (headerAccessor.getSessionAttributes() != null) {
            headerAccessor.getSessionAttributes().put("roomId", roomId);
        }
    }
}
