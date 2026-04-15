import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { buildBackendUrl } from '../core/config/auth.config';

export type StudyRoomMember = {
  userId: number;
  name: string;
  joinedAt: string;
};

export type StudyRoom = {
  id: number;
  name: string;
  ownerId: number;
  ownerName: string;
  createdAt: string;
  startTime: string;
  studyDuration: number;
  breakDuration: number;
  maxCapacity: number;
  active: boolean;
  memberCount: number;
  members: StudyRoomMember[];
  joined: boolean;
};

export type CreateStudyRoomRequest = {
  name: string;
  studyDuration?: number;
  breakDuration?: number;
  maxCapacity?: number;
};

export type RoomTimerResponse = {
  startTime: string;
  studyDuration: number;
  breakDuration: number;
};

export type RoomChatMessage = {
  id: number;
  roomId: number;
  senderId: number;
  senderName: string;
  content: string;
  createdAt: string;
};

@Injectable({
  providedIn: 'root'
})
export class SharedStudyRoomService {
  private readonly http = inject(HttpClient);

  listRooms(): Observable<StudyRoom[]> {
    return this.http.get<StudyRoom[]>(buildBackendUrl('/api/rooms'), {
      withCredentials: true
    });
  }

  createRoom(request: CreateStudyRoomRequest): Observable<StudyRoom> {
    return this.http.post<StudyRoom>(buildBackendUrl('/api/rooms'), request, {
      withCredentials: true
    });
  }

  joinRoom(roomId: number): Observable<StudyRoom> {
    return this.http.post<StudyRoom>(buildBackendUrl(`/api/rooms/${roomId}/join`), {}, {
      withCredentials: true
    });
  }

  leaveRoom(roomId: number): Observable<StudyRoom> {
    return this.http.post<StudyRoom>(buildBackendUrl(`/api/rooms/${roomId}/leave`), {}, {
      withCredentials: true
    });
  }

  deleteRoom(roomId: number): Observable<void> {
    return this.http.delete<void>(buildBackendUrl(`/api/rooms/${roomId}`), {
      withCredentials: true
    });
  }

  getTimer(roomId: number): Observable<RoomTimerResponse> {
    return this.http.get<RoomTimerResponse>(buildBackendUrl(`/api/rooms/${roomId}/timer`), {
      withCredentials: true
    });
  }

  getMessages(roomId: number): Observable<RoomChatMessage[]> {
    return this.http.get<RoomChatMessage[]>(buildBackendUrl(`/api/rooms/${roomId}/messages`), {
      withCredentials: true
    });
  }
}
