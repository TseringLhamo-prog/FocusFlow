import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  catchError,
  finalize,
  of,
  shareReplay,
  tap,
  throwError
} from 'rxjs';
import { buildBackendUrl, getLogoutUrl } from '../core/config/auth.config';

export type AppUser = {
  id: number;
  name: string;
  email: string;
};

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly currentUserSubject = new BehaviorSubject<AppUser | null>(null);
  private hasLoaded = false;
  private loadCurrentUserRequest$?: Observable<AppUser | null>;

  readonly currentUser$ = this.currentUserSubject.asObservable();

  getCurrentUserSnapshot(): AppUser | null {
    return this.currentUserSubject.value;
  }

  loadCurrentUser(force = false): Observable<AppUser | null> {
    if (!force && this.hasLoaded) {
      return of(this.currentUserSubject.value);
    }

    if (!force && this.loadCurrentUserRequest$) {
      return this.loadCurrentUserRequest$;
    }

    this.loadCurrentUserRequest$ = this.http
      .get<AppUser>(buildBackendUrl('/api/users/me'), {
        withCredentials: true
      })
      .pipe(
        tap((user) => {
          this.currentUserSubject.next(user);
          this.hasLoaded = true;
        }),
        catchError((error) => {
          if (error.status === 401 || error.status === 403) {
            this.currentUserSubject.next(null);
            this.hasLoaded = true;
            return of(null);
          }

          return throwError(() => error);
        }),
        finalize(() => {
          this.loadCurrentUserRequest$ = undefined;
        }),
        shareReplay(1)
      );

    return this.loadCurrentUserRequest$;
  }

  logout(): void {
    this.currentUserSubject.next(null);
    this.hasLoaded = false;
    window.location.assign(getLogoutUrl());
  }
}
