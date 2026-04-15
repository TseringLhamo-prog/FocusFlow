import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, ElementRef, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { RoomChatSocketService } from '../../services/room-chat-socket.service';
import {
  CreateStudyRoomRequest,
  RoomChatMessage,
  RoomTimerResponse,
  SharedStudyRoomService,
  StudyRoom,
  StudyRoomMember
} from '../../services/shared-study-room.service';
import { AppUser, UserService } from '../../services/user.service';

type TimerPhase = 'STUDY' | 'BREAK';

@Component({
  selector: 'app-group-chat-page',
  standalone: true,
  imports: [AsyncPipe, DatePipe, FormsModule],
  templateUrl: './group-chat-page.component.html',
  styleUrl: './group-chat-page.component.css'
})
export class GroupChatPageComponent {
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly sharedStudyRoomService = inject(SharedStudyRoomService);
  private readonly roomChatSocketService = inject(RoomChatSocketService);
  private readonly subscriptions = new Subscription();
  private readonly roomRefreshIntervalMs = 5000;
  private timerData: RoomTimerResponse | null = null;
  private timerIntervalId: number | null = null;
  private roomRefreshIntervalId: number | null = null;
  private isRoomRefreshInFlight = false;

  @ViewChild('messageViewport')
  private messageViewport?: ElementRef<HTMLDivElement>;

  protected readonly socketStatus$ = this.roomChatSocketService.status$;
  protected readonly socketError$ = this.roomChatSocketService.error$;
  protected readonly quickPrompts: string[] = [
    'What is my goal for this break?',
    'Share one thing I finished this round',
    'Ask the room for a quick concept check'
  ];

  protected currentUser: AppUser | null = null;
  protected rooms: StudyRoom[] = [];
  protected activeRoom: StudyRoom | null = null;
  protected roomMessages: RoomChatMessage[] = [];
  protected createRoomName = '';
  protected createStudyDurationMinutes = 25;
  protected createBreakDurationMinutes = 5;
  protected createMaxCapacity = 15;
  protected chatDraft = '';
  protected timerPhase: TimerPhase = 'STUDY';
  protected remainingSeconds = 0;
  protected roomMessage = '';
  protected roomError = '';
  protected chatError = '';

  ngOnInit(): void {
    this.subscriptions.add(
      this.userService.loadCurrentUser().subscribe({
        next: (user) => {
          this.currentUser = user;

          if (!user) {
            void this.router.navigate(['/']);
            return;
          }

          this.loadRooms();
          this.startRoomAutoRefresh();
        },
        error: () => {
          this.roomError = 'We could not load shared study rooms right now.';
        }
      })
    );

    this.subscriptions.add(
      this.roomChatSocketService.messages$.subscribe((message) => {
        if (message.roomId !== this.activeRoom?.id || this.roomMessages.some((item) => item.id === message.id)) {
          return;
        }

        this.roomMessages = [...this.roomMessages, message];
        this.scrollMessagesToBottom();
      })
    );

    this.subscriptions.add(
      this.roomChatSocketService.error$.subscribe((error) => {
        if (error) {
          this.chatError = error;
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.stopTimer();
    this.stopRoomAutoRefresh();
    this.roomChatSocketService.disconnect();
    this.subscriptions.unsubscribe();
  }

  protected loadRooms(selectedRoomId?: number): void {
    if (this.isRoomRefreshInFlight) {
      return;
    }

    this.roomError = '';
    this.isRoomRefreshInFlight = true;
    const previousActiveRoom = this.activeRoom;

    const request = this.sharedStudyRoomService.listRooms().subscribe({
      next: (rooms) => {
        this.rooms = rooms;

        if (previousActiveRoom) {
          const refreshedRoom = rooms.find((room) => room.id === previousActiveRoom.id);

          if (refreshedRoom?.joined) {
            this.announceNewMembers(previousActiveRoom, refreshedRoom);
            this.activeRoom = refreshedRoom;
          } else {
            this.resetActiveRoom();
            this.roomMessage = refreshedRoom
              ? `You are no longer in ${previousActiveRoom.name}.`
              : `${previousActiveRoom.name} is no longer available.`;
          }
        }

        if (selectedRoomId) {
          const selectedRoom = rooms.find((room) => room.id === selectedRoomId);

          if (selectedRoom?.joined) {
            this.activeRoom = selectedRoom;
          }
        }
      },
      error: (error) => {
        this.roomError = this.readError(error, 'We could not refresh rooms right now.');
      }
    });

    request.add(() => {
      this.isRoomRefreshInFlight = false;
    });

    this.subscriptions.add(request);
  }

  protected createRoom(): void {
    const roomName = this.createRoomName.trim();

    if (!roomName) {
      this.roomError = 'Room name is required.';
      return;
    }

    const request: CreateStudyRoomRequest = {
      name: roomName,
      studyDuration: this.toDurationSeconds(this.createStudyDurationMinutes),
      breakDuration: this.toDurationSeconds(this.createBreakDurationMinutes),
      maxCapacity: Number(this.createMaxCapacity) || undefined
    };

    this.roomError = '';
    this.roomMessage = '';

    this.subscriptions.add(
      this.sharedStudyRoomService.createRoom(request).subscribe({
        next: (room) => {
          this.createRoomName = '';
          this.roomMessage = `${room.name} is live and the timer has already started.`;
          this.enterRoom(room);
          this.loadRooms(room.id);
        },
        error: (error) => {
          this.roomError = this.readError(error, 'We could not create that room.');
        }
      })
    );
  }

  protected joinRoom(room: StudyRoom): void {
    this.roomError = '';
    this.roomMessage = '';

    this.subscriptions.add(
      this.sharedStudyRoomService.joinRoom(room.id).subscribe({
        next: (joinedRoom) => {
          this.roomMessage = `Joined ${joinedRoom.name}.`;
          this.enterRoom(joinedRoom);
          this.loadRooms(joinedRoom.id);
        },
        error: (error) => {
          this.roomError = this.readError(error, 'We could not join that room.');
        }
      })
    );
  }

  protected openJoinedRoom(room: StudyRoom): void {
    this.enterRoom(room);
  }

  protected leaveActiveRoom(): void {
    if (!this.activeRoom) {
      return;
    }

    const roomId = this.activeRoom.id;
    const roomName = this.activeRoom.name;

    this.roomError = '';
    this.roomMessage = '';

    this.subscriptions.add(
      this.sharedStudyRoomService.leaveRoom(roomId).subscribe({
        next: () => {
          this.resetActiveRoom();
          this.roomMessage = `Left ${roomName}.`;
          this.loadRooms();
        },
        error: (error) => {
          this.roomError = this.readError(error, 'We could not leave that room.');
        }
      })
    );
  }

  protected deleteRoom(room: StudyRoom): void {
    if (!this.isOwner(room)) {
      return;
    }

    const confirmed = window.confirm(`Delete "${room.name}" for everyone?`);

    if (!confirmed) {
      return;
    }

    this.roomError = '';
    this.roomMessage = '';

    this.subscriptions.add(
      this.sharedStudyRoomService.deleteRoom(room.id).subscribe({
        next: () => {
          if (this.activeRoom?.id === room.id) {
            this.resetActiveRoom();
          }

          this.roomMessage = `${room.name} was deleted.`;
          this.loadRooms();
        },
        error: (error) => {
          this.roomError = this.readError(error, 'We could not delete that room.');
        }
      })
    );
  }

  protected sendMessage(): void {
    if (!this.activeRoom || !this.currentUser || !this.isBreakPhase) {
      return;
    }

    const content = this.chatDraft.trim();

    if (!content) {
      return;
    }

    this.chatError = '';

    const sent = this.roomChatSocketService.sendMessage(this.activeRoom.id, {
      senderId: this.currentUser.id,
      content
    });

    if (sent) {
      this.chatDraft = '';
    }
  }

  protected useQuickPrompt(prompt: string): void {
    this.chatDraft = prompt;
  }

  protected handleChatKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' || event.shiftKey) {
      return;
    }

    event.preventDefault();
    this.sendMessage();
  }

  protected get isBreakPhase(): boolean {
    return this.timerPhase === 'BREAK';
  }

  protected get formattedRemainingTime(): string {
    const minutes = Math.floor(this.remainingSeconds / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (this.remainingSeconds % 60).toString().padStart(2, '0');

    return `${minutes}:${seconds}`;
  }

  protected isRoomFull(room: StudyRoom): boolean {
    return room.memberCount >= room.maxCapacity;
  }

  protected isOwner(room: StudyRoom | null): boolean {
    return !!room && this.currentUser?.id === room.ownerId;
  }

  protected isOwnMessage(message: RoomChatMessage): boolean {
    return this.currentUser?.id === message.senderId;
  }

  protected toMinutes(seconds: number): number {
    return Math.round(seconds / 60);
  }

  protected getMemberLabel(member: StudyRoomMember, room: StudyRoom): string {
    return member.userId === room.ownerId ? `${member.name} · owner` : member.name;
  }

  private enterRoom(room: StudyRoom): void {
    this.resetActiveRoom();
    this.activeRoom = room;
    this.chatError = '';
    this.roomError = '';
    this.roomChatSocketService.clearError();

    this.subscriptions.add(
      forkJoin({
        timer: this.sharedStudyRoomService.getTimer(room.id),
        messages: this.sharedStudyRoomService.getMessages(room.id)
      }).subscribe({
        next: ({ timer, messages }) => {
          this.timerData = timer;
          this.roomMessages = messages;
          this.startTimer();
          this.roomChatSocketService.connect(room.id);
          this.scrollMessagesToBottom();
        },
        error: (error) => {
          this.roomError = this.readError(error, 'We could not open that room.');
          this.resetActiveRoom();
        }
      })
    );
  }

  private startTimer(): void {
    this.stopTimer();
    this.syncTimer();
    this.timerIntervalId = window.setInterval(() => this.syncTimer(), 1000);
  }

  private stopTimer(): void {
    if (this.timerIntervalId !== null) {
      window.clearInterval(this.timerIntervalId);
      this.timerIntervalId = null;
    }
  }

  private startRoomAutoRefresh(): void {
    if (this.roomRefreshIntervalId !== null) {
      return;
    }

    this.roomRefreshIntervalId = window.setInterval(() => {
      if (this.currentUser) {
        this.loadRooms(this.activeRoom?.id);
      }
    }, this.roomRefreshIntervalMs);
  }

  private stopRoomAutoRefresh(): void {
    if (this.roomRefreshIntervalId !== null) {
      window.clearInterval(this.roomRefreshIntervalId);
      this.roomRefreshIntervalId = null;
    }
  }

  private syncTimer(): void {
    if (!this.timerData) {
      this.timerPhase = 'STUDY';
      this.remainingSeconds = 0;
      return;
    }

    const startTime = new Date(this.timerData.startTime).getTime();
    const now = Date.now();
    const elapsedSeconds = Math.max(0, Math.floor((now - startTime) / 1000));
    const cycleLength = this.timerData.studyDuration + this.timerData.breakDuration;
    const position = cycleLength === 0 ? 0 : elapsedSeconds % cycleLength;

    if (position < this.timerData.studyDuration) {
      this.timerPhase = 'STUDY';
      this.remainingSeconds = this.timerData.studyDuration - position;
      return;
    }

    this.timerPhase = 'BREAK';
    this.remainingSeconds = cycleLength - position;
  }

  private resetActiveRoom(): void {
    this.stopTimer();
    this.roomChatSocketService.disconnect();
    this.roomChatSocketService.clearError();
    this.activeRoom = null;
    this.roomMessages = [];
    this.timerData = null;
    this.timerPhase = 'STUDY';
    this.remainingSeconds = 0;
    this.chatDraft = '';
    this.chatError = '';
  }

  private scrollMessagesToBottom(): void {
    queueMicrotask(() => {
      this.messageViewport?.nativeElement.scrollTo({
        top: this.messageViewport.nativeElement.scrollHeight,
        behavior: 'smooth'
      });
    });
  }

  private announceNewMembers(previousRoom: StudyRoom, refreshedRoom: StudyRoom): void {
    const previousMemberIds = new Set(previousRoom.members.map((member) => member.userId));
    const newMembers = refreshedRoom.members.filter(
      (member) => !previousMemberIds.has(member.userId) && member.userId !== this.currentUser?.id
    );

    if (!newMembers.length) {
      return;
    }

    const memberNames = newMembers.map((member) => member.name);
    const lastMemberName = memberNames[memberNames.length - 1];
    this.roomMessage =
      memberNames.length === 1
        ? `${memberNames[0]} joined ${refreshedRoom.name}.`
        : `${memberNames.slice(0, -1).join(', ')} and ${lastMemberName} joined ${refreshedRoom.name}.`;
  }

  private toDurationSeconds(value: number): number | undefined {
    const minutes = Number(value);

    if (!Number.isFinite(minutes) || minutes <= 0) {
      return undefined;
    }

    return Math.round(minutes * 60);
  }

  private readError(error: unknown, fallback: string): string {
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const nestedError = (error as { error?: unknown }).error;

      if (typeof nestedError === 'string' && nestedError.trim()) {
        return nestedError;
      }

      if (typeof nestedError === 'object' && nestedError !== null && 'message' in nestedError) {
        const message = (nestedError as { message?: unknown }).message;

        if (typeof message === 'string' && message.trim()) {
          return message;
        }
      }
    }

    return fallback;
  }
}
