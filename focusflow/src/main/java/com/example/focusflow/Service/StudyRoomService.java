package com.example.focusflow.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.focusflow.DTO.CreateStudyRoomRequest;
import com.example.focusflow.DTO.RoomTimerResponse;
import com.example.focusflow.DTO.RoomTimerState;
import com.example.focusflow.DTO.StudyRoomMemberResponse;
import com.example.focusflow.DTO.StudyRoomResponse;
import com.example.focusflow.Model.RoomMember;
import com.example.focusflow.Model.StudyRoom;
import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.ChatMessageRepository;
import com.example.focusflow.Repositories.RoomMemberRepository;
import com.example.focusflow.Repositories.StudyRoomRepository;

@Service
@Transactional
public class StudyRoomService {

    private static final int DEFAULT_STUDY_DURATION = 1500;
    private static final int DEFAULT_BREAK_DURATION = 300;
    private static final int DEFAULT_MAX_CAPACITY = 15;
    private static final Duration INACTIVE_ROOM_GRACE_PERIOD = Duration.ofMinutes(5);

    private final StudyRoomRepository studyRoomRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final ChatMessageRepository chatMessageRepository;

    public StudyRoomService(
            StudyRoomRepository studyRoomRepository,
            RoomMemberRepository roomMemberRepository,
            ChatMessageRepository chatMessageRepository) {
        this.studyRoomRepository = studyRoomRepository;
        this.roomMemberRepository = roomMemberRepository;
        this.chatMessageRepository = chatMessageRepository;
    }

    public List<StudyRoomResponse> getActiveRooms(User currentUser) {
        purgeExpiredInactiveRooms();

        return studyRoomRepository.findAllActiveRooms().stream()
                .map((room) -> toResponse(room, currentUser.getId()))
                .toList();
    }

    public StudyRoomResponse createRoom(CreateStudyRoomRequest request, User owner) {
        purgeExpiredInactiveRooms();

        Instant now = Instant.now();
        StudyRoom room = new StudyRoom();
        room.setName(normalizeRoomName(request.name()));
        room.setOwner(owner);
        room.setCreatedAt(now);
        room.setStartTime(now);
        room.setStudyDuration(resolvePositiveValue(request.studyDuration(), DEFAULT_STUDY_DURATION, "studyDuration"));
        room.setBreakDuration(resolvePositiveValue(request.breakDuration(), DEFAULT_BREAK_DURATION, "breakDuration"));
        room.setMaxCapacity(resolvePositiveValue(request.maxCapacity(), DEFAULT_MAX_CAPACITY, "maxCapacity"));
        room.setActive(true);
        room.setInactiveAt(null);

        StudyRoom savedRoom = studyRoomRepository.save(room);
        roomMemberRepository.save(new RoomMember(savedRoom, owner, now));

        return toResponse(savedRoom, owner.getId(), 1, true);
    }

    public StudyRoomResponse joinRoom(Long roomId, User user) {
        purgeExpiredInactiveRooms();

        StudyRoom room = getRequiredActiveRoomForUpdate(roomId);

        if (roomMemberRepository.existsByRoom_IdAndUser_Id(roomId, user.getId())) {
            long memberCount = roomMemberRepository.countByRoom_Id(roomId);
            return toResponse(room, user.getId(), memberCount, true);
        }

        long memberCount = roomMemberRepository.countByRoom_Id(roomId);

        if (memberCount >= room.getMaxCapacity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Room is full.");
        }

        roomMemberRepository.save(new RoomMember(room, user, Instant.now()));
        room.setActive(true);
        room.setInactiveAt(null);

        return toResponse(room, user.getId(), memberCount + 1, true);
    }

    public StudyRoomResponse leaveRoom(Long roomId, User user) {
        purgeExpiredInactiveRooms();

        StudyRoom room = getRequiredRoomForUpdate(roomId);
        RoomMember membership = roomMemberRepository.findByRoom_IdAndUser_Id(roomId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "You are not a member of this room."));

        roomMemberRepository.delete(membership);
        roomMemberRepository.flush();
        long remainingMembers = roomMemberRepository.countByRoom_Id(roomId);

        if (remainingMembers <= 0) {
            room.setActive(false);
            room.setInactiveAt(Instant.now());
        }

        return toResponse(room, user.getId(), remainingMembers, false);
    }

    public void deleteRoom(Long roomId, User user) {
        purgeExpiredInactiveRooms();

        StudyRoom room = getRequiredRoomForUpdate(roomId);
        validateOwner(room, user.getId());
        deleteRoomAndAssociations(room);
    }

    public RoomTimerResponse getTimer(Long roomId, User currentUser) {
        StudyRoom room = getRequiredActiveMemberRoom(roomId, currentUser.getId());
        return new RoomTimerResponse(room.getStartTime(), room.getStudyDuration(), room.getBreakDuration());
    }

    public StudyRoom getRequiredActiveMemberRoom(Long roomId, Long userId) {
        purgeExpiredInactiveRooms();

        StudyRoom room = getRequiredActiveRoom(roomId);
        validateMembership(roomId, userId);
        return room;
    }

    @Transactional(readOnly = true)
    public RoomTimerState calculateTimerState(StudyRoom room, Instant now) {
        long elapsedSeconds = Math.max(0L, Duration.between(room.getStartTime(), now).getSeconds());
        long cycleLength = room.getStudyDuration().longValue() + room.getBreakDuration().longValue();
        long position = cycleLength == 0 ? 0 : Math.floorMod(elapsedSeconds, cycleLength);

        if (position < room.getStudyDuration()) {
            return new RoomTimerState("STUDY", room.getStudyDuration() - position);
        }

        return new RoomTimerState("BREAK", cycleLength - position);
    }

    @Transactional(readOnly = true)
    public boolean isBreakPhase(StudyRoom room, Instant now) {
        return "BREAK".equals(calculateTimerState(room, now).phase());
    }

    public void purgeExpiredInactiveRooms() {
        Instant cutoff = Instant.now().minus(INACTIVE_ROOM_GRACE_PERIOD);
        List<StudyRoom> expiredRooms = studyRoomRepository.findByActiveFalseAndInactiveAtBefore(cutoff);

        for (StudyRoom room : expiredRooms) {
            deleteRoomAndAssociations(room);
        }
    }

    private StudyRoom getRequiredActiveRoom(Long roomId) {
        StudyRoom room = getRequiredRoom(roomId);

        if (!room.isActive()) {
            throw new ResponseStatusException(HttpStatus.GONE, "Room is no longer active.");
        }

        return room;
    }

    private StudyRoom getRequiredActiveRoomForUpdate(Long roomId) {
        StudyRoom room = getRequiredRoomForUpdate(roomId);

        if (!room.isActive()) {
            throw new ResponseStatusException(HttpStatus.GONE, "Room is no longer active.");
        }

        return room;
    }

    private StudyRoom getRequiredRoom(Long roomId) {
        return studyRoomRepository.findByIdWithOwner(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Room not found."));
    }

    private StudyRoom getRequiredRoomForUpdate(Long roomId) {
        return studyRoomRepository.findForUpdateById(roomId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Room not found."));
    }

    private void validateMembership(Long roomId, Long userId) {
        if (!roomMemberRepository.existsByRoom_IdAndUser_Id(roomId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not a member of this room.");
        }
    }

    private StudyRoomResponse toResponse(StudyRoom room, Long currentUserId) {
        long memberCount = roomMemberRepository.countByRoom_Id(room.getId());
        boolean joined = roomMemberRepository.existsByRoom_IdAndUser_Id(room.getId(), currentUserId);
        return toResponse(room, currentUserId, memberCount, joined);
    }

    private StudyRoomResponse toResponse(StudyRoom room, Long currentUserId, long memberCount, boolean joined) {
        List<StudyRoomMemberResponse> members = roomMemberRepository.findByRoom_IdOrderByJoinedAtAsc(room.getId()).stream()
                .map((membership) -> new StudyRoomMemberResponse(
                        membership.getUser().getId(),
                        membership.getUser().getName(),
                        membership.getJoinedAt()))
                .toList();

        return new StudyRoomResponse(
                room.getId(),
                room.getName(),
                room.getOwner().getId(),
                room.getOwner().getName(),
                room.getCreatedAt(),
                room.getStartTime(),
                room.getStudyDuration(),
                room.getBreakDuration(),
                room.getMaxCapacity(),
                room.isActive(),
                memberCount,
                members,
                joined && currentUserId != null);
    }

    private void validateOwner(StudyRoom room, Long userId) {
        if (!room.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the room owner can delete this room.");
        }
    }

    private void deleteRoomAndAssociations(StudyRoom room) {
        chatMessageRepository.deleteByRoom_Id(room.getId());
        roomMemberRepository.deleteByRoom_Id(room.getId());
        studyRoomRepository.delete(room);
    }

    private String normalizeRoomName(String name) {
        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Room name is required.");
        }

        return name.trim();
    }

    private int resolvePositiveValue(Integer providedValue, int defaultValue, String fieldName) {
        if (providedValue == null) {
            return defaultValue;
        }

        if (providedValue <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, fieldName + " must be greater than zero.");
        }

        return providedValue;
    }
}
