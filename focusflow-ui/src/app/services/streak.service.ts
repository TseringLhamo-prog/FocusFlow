import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { buildBackendUrl } from '../core/config/auth.config';

type StudyStreakResponse = {
  streak: number;
};

@Injectable({
  providedIn: 'root'
})
export class StreakService {
  private readonly http = inject(HttpClient);
  private readonly streakSubject = new BehaviorSubject<number>(0);

  readonly streak$ = this.streakSubject.asObservable();

  loadStreak(userId: number): Observable<number> {
    return this.http
      .get<StudyStreakResponse>(buildBackendUrl(`/api/streak/${userId}`), {
        withCredentials: true
      })
      .pipe(
        tap((response) => {
          this.streakSubject.next(response.streak);
        }),
        map((response) => response.streak)
      );
  }

  reset(): void {
    this.streakSubject.next(0);
  }
}
