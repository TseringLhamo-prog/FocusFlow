package com.example.focusflow.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.focusflow.DTO.CreateStudyRoomRequest;
import com.example.focusflow.DTO.RoomChatMessageResponse;
import com.example.focusflow.DTO.RoomTimerResponse;
import com.example.focusflow.DTO.StudyRoomResponse;
import com.example.focusflow.Model.User;
import com.example.focusflow.Service.RoomChatService;
import com.example.focusflow.Service.StudyRoomService;
import com.example.focusflow.Service.UserService;

@RestController
@RequestMapping({ "/api/rooms", "/rooms" })
public class StudyRoomController {

    private final StudyRoomService studyRoomService;
    private final RoomChatService roomChatService;
    private final UserService userService;

    public StudyRoomController(
            StudyRoomService studyRoomService,
            RoomChatService roomChatService,
            UserService userService) {
        this.studyRoomService = studyRoomService;
        this.roomChatService = roomChatService;
        this.userService = userService;
    }

    @GetMapping
    public List<StudyRoomResponse> getActiveRooms(@AuthenticationPrincipal OAuth2User principal) {
        return studyRoomService.getActiveRooms(getRequiredUser(principal));
    }

    @PostMapping
    public StudyRoomResponse createRoom(
            @RequestBody CreateStudyRoomRequest request,
            @AuthenticationPrincipal OAuth2User principal) {
        return studyRoomService.createRoom(request, getRequiredUser(principal));
    }

    @PostMapping("/{id}/join")
    public StudyRoomResponse joinRoom(@PathVariable Long id, @AuthenticationPrincipal OAuth2User principal) {
        return studyRoomService.joinRoom(id, getRequiredUser(principal));
    }

    @PostMapping("/{id}/leave")
    public StudyRoomResponse leaveRoom(@PathVariable Long id, @AuthenticationPrincipal OAuth2User principal) {
        return studyRoomService.leaveRoom(id, getRequiredUser(principal));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRoom(@PathVariable Long id, @AuthenticationPrincipal OAuth2User principal) {
        studyRoomService.deleteRoom(id, getRequiredUser(principal));
    }

    @GetMapping("/{id}/timer")
    public RoomTimerResponse getRoomTimer(@PathVariable Long id, @AuthenticationPrincipal OAuth2User principal) {
        return studyRoomService.getTimer(id, getRequiredUser(principal));
    }

    @GetMapping("/{id}/messages")
    public List<RoomChatMessageResponse> getRoomMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal OAuth2User principal) {
        return roomChatService.getMessages(id, getRequiredUser(principal));
    }

    private User getRequiredUser(OAuth2User principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required.");
        }

        String email = principal.getAttribute("email");

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user email is unavailable.");
        }

        return userService.getByEmail(email);
    }
}
