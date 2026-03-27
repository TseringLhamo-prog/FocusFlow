import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type StudyType = {
  id: number;
  name: string;
  active: boolean;
};

@Injectable({
  providedIn: 'root'
})
export class StudyTypeService {
  private nextId = 1;

  private readonly studyTypesSubject = new BehaviorSubject<StudyType[]>([]);

  readonly studyTypes$ = this.studyTypesSubject.asObservable();

  getActiveStudyTypes(): StudyType[] {
    return this.studyTypesSubject.value.filter((studyType) => studyType.active);
  }

  addStudyType(name: string): void {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    const newStudyType: StudyType = {
      id: this.nextId++,
      name: trimmedName,
      active: true
    };

    this.studyTypesSubject.next([...this.studyTypesSubject.value, newStudyType]);
  }

  updateStudyType(id: number, name: string): void {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return;
    }

    this.studyTypesSubject.next(
      this.studyTypesSubject.value.map((studyType) =>
        studyType.id === id
          ? {
              ...studyType,
              name: trimmedName
            }
          : studyType
      )
    );
  }

  deleteStudyType(id: number): void {
    this.studyTypesSubject.next(
      this.studyTypesSubject.value.filter((studyType) => studyType.id !== id)
    );
  }
}
