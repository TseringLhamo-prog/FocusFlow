import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TimerComponent } from '../../components/timer/timer.component';
import { StudyType, StudyTypeService } from '../../services/study-type.service';
import { TimerService } from '../../services/timer.service';

@Component({
  selector: 'app-timer-page',
  standalone: true,
  imports: [AsyncPipe, FormsModule, TimerComponent],
  templateUrl: './timer-page.component.html',
  styleUrl: './timer-page.component.css'
})
export class TimerPageComponent {
  private readonly studyTypeService = inject(StudyTypeService);

  protected readonly settings$ = inject(TimerService).settings$;
  protected readonly studyTypes$ = this.studyTypeService.studyTypes$;

  protected isEditingStudyTypes = false;
  protected selectedStudyType: StudyType | null = null;
  protected newStudyTypeName = '';
  protected readonly studyTypeDrafts: Record<number, string> = {};

  protected openStudyTypeEditor(studyTypes: StudyType[]): void {
    this.isEditingStudyTypes = true;
    this.syncDrafts(studyTypes);
  }

  protected closeStudyTypeEditor(): void {
    this.isEditingStudyTypes = false;
  }

  protected addStudyType(): void {
    this.studyTypeService.addStudyType(this.newStudyTypeName);
    this.newStudyTypeName = '';
  }

  protected saveStudyType(studyType: StudyType): void {
    const draftName = this.studyTypeDrafts[studyType.id] ?? studyType.name;

    this.studyTypeService.updateStudyType(studyType.id, draftName);
    this.studyTypeDrafts[studyType.id] = draftName.trim() || studyType.name;
  }

  protected deleteStudyType(studyType: StudyType): void {
    if (this.selectedStudyType?.id === studyType.id) {
      this.selectedStudyType = null;
    }

    delete this.studyTypeDrafts[studyType.id];
    this.studyTypeService.deleteStudyType(studyType.id);
  }

  protected startStudyType(studyType: StudyType): void {
    this.selectedStudyType = studyType;
    this.isEditingStudyTypes = false;
  }

  protected returnToStudyTypes(): void {
    this.selectedStudyType = null;
  }

  private syncDrafts(studyTypes: StudyType[]): void {
    for (const studyType of studyTypes) {
      this.studyTypeDrafts[studyType.id] = studyType.name;
    }
  }
}
