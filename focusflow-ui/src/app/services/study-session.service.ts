import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { buildBackendUrl } from '../core/config/auth.config';

export type StudySession = {
  id: number;
  userId: number;
  studyTypeId: number;
  studyTypeName: string;
  durationMinutes: number | null;
  sessionType: string;
  startTime: string;
  endTime: string | null;
};

export type CreateStudySessionRequest = {
  userId: number;
  studyTypeId: number;
  durationMinutes: number;
  sessionType: string;
  startTime: string;
  endTime: string;
};

@Injectable({
  providedIn: 'root'
})
export class StudySessionService {
  private readonly http = inject(HttpClient);

  startSession(userId: number, studyTypeId: number): Observable<StudySession> {
    return this.http.post<StudySession>(
      buildBackendUrl('/api/sessions/start'),
      { userId, studyTypeId },
      { withCredentials: true }
    );
  }

  stopSession(sessionId: number): Observable<StudySession> {
    return this.http.post<StudySession>(
      buildBackendUrl(`/api/sessions/${sessionId}/stop`),
      {},
      { withCredentials: true }
    );
  }

  createSession(request: CreateStudySessionRequest): Observable<StudySession> {
    return this.http.post<StudySession>(buildBackendUrl('/api/sessions'), request, {
      withCredentials: true
    });
  }

  getSessionsByUser(userId: number, date?: string): Observable<StudySession[]> {
    let params = new HttpParams();

    if (date) {
      params = params.set('date', date);
    }

    return this.http.get<StudySession[]>(buildBackendUrl(`/api/sessions/user/${userId}`), {
      params,
      withCredentials: true
    });
  }
}
