import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, forkJoin, map, switchMap, tap, throwError } from 'rxjs';
import { buildBackendUrl } from '../core/config/auth.config';

export type StudyType = {
  id: number;
  name: string;
  active: boolean;
};

@Injectable({
  providedIn: 'root'
})
export class StudyTypeService {
  private readonly http = inject(HttpClient);
  private readonly studyTypesSubject = new BehaviorSubject<StudyType[]>([]);
  private readonly activeStudyTypesSubject = new BehaviorSubject<StudyType[]>([]);

  readonly studyTypes$ = this.studyTypesSubject.asObservable();
  readonly activeStudyTypes$ = this.activeStudyTypesSubject.asObservable();

  getStudyTypesSnapshot(): StudyType[] {
    return this.studyTypesSubject.value;
  }

  loadStudyTypes(userId: number): Observable<StudyType[]> {
    return forkJoin({
      studyTypes: this.http.get<StudyType[]>(buildBackendUrl(`/api/study-types/user/${userId}`), {
        withCredentials: true
      }),
      activeStudyTypes: this.http.get<StudyType[]>(buildBackendUrl(`/api/study-types/user/${userId}/active`), {
        withCredentials: true
      })
    }).pipe(
      tap(({ studyTypes, activeStudyTypes }) => {
        this.studyTypesSubject.next(studyTypes);
        this.activeStudyTypesSubject.next(activeStudyTypes);
      }),
      map(({ studyTypes }) => studyTypes)
    );
  }

  createStudyType(userId: number, name: string): Observable<StudyType> {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return throwError(() => new Error('Study type name is required.'));
    }

    return this.http
      .post<StudyType>(
        buildBackendUrl('/api/study-types'),
        { userId, name: trimmedName },
        { withCredentials: true }
      )
      .pipe(switchMap((studyType) => this.refreshAfterMutation(userId, studyType)));
  }

  updateStudyType(userId: number, id: number, name: string): Observable<StudyType> {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return throwError(() => new Error('Study type name is required.'));
    }

    return this.http
      .put<StudyType>(buildBackendUrl(`/api/study-types/${id}`), null, {
        params: { name: trimmedName },
        withCredentials: true
      })
      .pipe(switchMap((studyType) => this.refreshAfterMutation(userId, studyType)));
  }

  setStudyTypeActive(userId: number, id: number, active: boolean): Observable<StudyType> {
    return this.http
      .put<StudyType>(buildBackendUrl(`/api/study-types/${id}/active`), null, {
        params: { active },
        withCredentials: true
      })
      .pipe(switchMap((studyType) => this.refreshAfterMutation(userId, studyType)));
  }

  private refreshAfterMutation(userId: number, studyType: StudyType): Observable<StudyType> {
    return this.loadStudyTypes(userId).pipe(map(() => studyType));
  }
}
