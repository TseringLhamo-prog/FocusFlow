import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { buildBackendUrl } from '../core/config/auth.config';

export type TimerSettings = {
  studyTimer: {
    minutes: number;
    seconds: number;
  };
  breakTimer: {
    minutes: number;
    seconds: number;
  };
  longBreakTimer: {
    minutes: number;
    seconds: number;
  };
  interval: {
    numOfIntervalsForLongBreak: number;
    numOfStudySessions: number;
  };
};

function createDefaultTimerSettings(): TimerSettings {
  return {
    studyTimer: { minutes: 25, seconds: 0 },
    breakTimer: { minutes: 5, seconds: 0 },
    longBreakTimer: { minutes: 15, seconds: 0 },
    interval: {
      numOfIntervalsForLongBreak: 4,
      numOfStudySessions: 12
    }
  };
}

@Injectable({
  providedIn: 'root'
})
export class TimerService {
  private readonly http = inject(HttpClient);
  private readonly settingsSubject = new BehaviorSubject<TimerSettings>(createDefaultTimerSettings());
  private hasLoaded = false;

  readonly settings$ = this.settingsSubject.asObservable();

  getSettings(): TimerSettings {
    return this.settingsSubject.value;
  }

  loadSettings(force = false): Observable<TimerSettings> {
    if (this.hasLoaded && !force) {
      return of(this.settingsSubject.value);
    }

    return this.http.get<TimerSettings>(buildBackendUrl('/api/timer-settings/me'), {
      withCredentials: true
    }).pipe(
      tap((settings) => {
        this.hasLoaded = true;
        this.settingsSubject.next(settings);
      })
    );
  }

  saveSettings(newSettings: TimerSettings): Observable<TimerSettings> {
    return this.http.put<TimerSettings>(buildBackendUrl('/api/timer-settings/me'), newSettings, {
      withCredentials: true
    }).pipe(
      tap((settings) => {
        this.hasLoaded = true;
        this.settingsSubject.next(settings);
      })
    );
  }
}
