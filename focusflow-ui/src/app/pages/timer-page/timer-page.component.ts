import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EMPTY, Subscription, forkJoin, of, switchMap } from 'rxjs';
import { StudySegmentStopReason, TimerComponent } from '../../components/timer/timer.component';
import { StudySession, StudySessionService } from '../../services/study-session.service';
import { StudyType, StudyTypeService } from '../../services/study-type.service';
import { StreakService } from '../../services/streak.service';
import { TimerService } from '../../services/timer.service';
import { AppUser, UserService } from '../../services/user.service';

@Component({
  selector: 'app-timer-page',
  standalone: true,
  imports: [AsyncPipe, FormsModule, TimerComponent],
  templateUrl: './timer-page.component.html',
  styleUrl: './timer-page.component.css'
})
export class TimerPageComponent {
  private readonly router = inject(Router);
  private readonly studyTypeService = inject(StudyTypeService);
  private readonly studySessionService = inject(StudySessionService);
  private readonly streakService = inject(StreakService);
  private readonly timerService = inject(TimerService);
  private readonly userService = inject(UserService);
  private readonly subscriptions = new Subscription();

  protected readonly settings$ = this.timerService.settings$;
  protected readonly studyTypes$ = this.studyTypeService.studyTypes$;
  protected readonly activeStudyTypes$ = this.studyTypeService.activeStudyTypes$;
  protected readonly streak$ = this.streakService.streak$;

  protected currentUser: AppUser | null = null;
  protected isEditingStudyTypes = false;
  protected selectedStudyType: StudyType | null = null;
  protected newStudyTypeName = '';
  protected readonly studyTypeDrafts: Record<number, string> = {};
  protected studyTypeMessage = '';
  protected studyTypeError = '';
  protected sessionMessage = '';
  protected sessionError = '';
  protected activeStudySessionId: number | null = null;

  private isStartingStudySession = false;
  private isStoppingStudySession = false;
  private pendingStudyStopReason: StudySegmentStopReason | null = null;
  private pendingStudyStart = false;

  ngOnInit(): void {
    this.subscriptions.add(
      this.userService
        .loadCurrentUser()
        .pipe(
          switchMap((user) => {
            this.currentUser = user;

            if (!user) {
              void this.router.navigate(['/']);
              return EMPTY;
            }

            return forkJoin([
              this.studyTypeService.loadStudyTypes(user.id),
              this.streakService.loadStreak(user.id),
              this.timerService.loadSettings()
            ]);
          })
        )
        .subscribe({
          error: () => {
            this.studyTypeError = 'We could not load your study data right now.';
          }
        })
    );
  }

  ngOnDestroy(): void {
    if (this.activeStudySessionId && !this.isStoppingStudySession) {
      this.studySessionService.stopSession(this.activeStudySessionId).subscribe({
        error: () => {}
      });
    }

    this.subscriptions.unsubscribe();
  }

  protected openStudyTypeEditor(studyTypes: StudyType[]): void {
    this.isEditingStudyTypes = true;
    this.syncDrafts(studyTypes);
    this.studyTypeMessage = '';
    this.studyTypeError = '';
  }

  protected closeStudyTypeEditor(): void {
    this.isEditingStudyTypes = false;
    this.studyTypeMessage = '';
    this.studyTypeError = '';
  }

  protected addStudyType(): void {
    const userId = this.currentUser?.id;

    if (!userId || !this.newStudyTypeName.trim()) {
      return;
    }

    this.studyTypeMessage = '';
    this.studyTypeError = '';

    this.subscriptions.add(
      this.studyTypeService.createStudyType(userId, this.newStudyTypeName).subscribe({
        next: (studyType) => {
          this.newStudyTypeName = '';
          this.studyTypeDrafts[studyType.id] = studyType.name;
          this.studyTypeMessage = `Added ${studyType.name}.`;
        },
        error: () => {
          this.studyTypeError = 'We could not add that study type.';
        }
      })
    );
  }

  protected saveStudyType(studyType: StudyType): void {
    const userId = this.currentUser?.id;
    const draftName = this.studyTypeDrafts[studyType.id] ?? studyType.name;

    if (!userId || !draftName.trim()) {
      return;
    }

    this.studyTypeMessage = '';
    this.studyTypeError = '';

    this.subscriptions.add(
      this.studyTypeService.updateStudyType(userId, studyType.id, draftName).subscribe({
        next: () => {
          this.studyTypeDrafts[studyType.id] = draftName.trim();
          this.studyTypeMessage = `${draftName.trim()} updated.`;
        },
        error: () => {
          this.studyTypeError = 'We could not update that study type.';
        }
      })
    );
  }

  protected toggleStudyTypeActive(studyType: StudyType): void {
    const userId = this.currentUser?.id;

    if (!userId) {
      return;
    }

    this.studyTypeMessage = '';
    this.studyTypeError = '';

    this.subscriptions.add(
      this.studyTypeService.setStudyTypeActive(userId, studyType.id, !studyType.active).subscribe({
        next: () => {
          if (studyType.active && this.selectedStudyType?.id === studyType.id) {
            this.selectedStudyType = null;
          }

          this.studyTypeMessage = studyType.active
            ? `${studyType.name} moved to inactive.`
            : `${studyType.name} restored.`;
        },
        error: () => {
          this.studyTypeError = 'We could not update that study type.';
        }
      })
    );
  }

  protected startStudyType(studyType: StudyType): void {
    if (!studyType.active) {
      return;
    }

    this.selectedStudyType = studyType;
    this.isEditingStudyTypes = false;
    this.sessionMessage = '';
    this.sessionError = '';
  }

  protected returnToStudyTypes(): void {
    this.pendingStudyStart = false;
    this.handleStudySegmentStopped('pause');
    this.selectedStudyType = null;
    this.sessionMessage = '';
    this.sessionError = '';
  }

  protected handleStudySegmentStarted(): void {
    const userId = this.currentUser?.id;
    const selectedStudyType = this.selectedStudyType;

    if (!userId || !selectedStudyType) {
      return;
    }

    if (this.activeStudySessionId || this.isStartingStudySession) {
      return;
    }

    if (this.isStoppingStudySession) {
      this.pendingStudyStart = true;
      return;
    }

    this.sessionMessage = '';
    this.sessionError = '';
    this.isStartingStudySession = true;

    this.subscriptions.add(
      this.studySessionService
        .startSession(userId, selectedStudyType.id)
        .subscribe({
          next: (session) => {
            this.isStartingStudySession = false;
            this.activeStudySessionId = session.id;

            if (this.pendingStudyStopReason) {
              const pendingReason = this.pendingStudyStopReason;
              this.pendingStudyStopReason = null;
              this.handleStudySegmentStopped(pendingReason);
            }
          },
          error: () => {
            this.isStartingStudySession = false;
            this.pendingStudyStopReason = null;
            this.sessionError = 'We could not start saving your study time.';
          }
        })
    );
  }

  protected handleStudySegmentStopped(reason: StudySegmentStopReason): void {
    const userId = this.currentUser?.id;

    if (this.isStartingStudySession && !this.activeStudySessionId) {
      this.pendingStudyStopReason = reason;
      return;
    }

    if (!userId || !this.activeStudySessionId || this.isStoppingStudySession) {
      return;
    }

    this.sessionMessage = '';
    this.sessionError = '';
    this.isStoppingStudySession = true;

    const sessionId = this.activeStudySessionId;

    this.subscriptions.add(
      this.studySessionService
        .stopSession(sessionId)
        .pipe(switchMap((session) => this.streakService.loadStreak(userId).pipe(switchMap(() => of(session)))))
        .subscribe({
          next: (session) => {
            this.activeStudySessionId = null;
            this.isStoppingStudySession = false;
            this.sessionMessage = this.buildSessionSavedMessage(session, reason);

            if (this.pendingStudyStart) {
              this.pendingStudyStart = false;
              this.handleStudySegmentStarted();
            }
          },
          error: () => {
            this.isStoppingStudySession = false;
            this.sessionError = 'We could not save your study time.';
          }
        })
    );
  }

  private buildSessionSavedMessage(
    session: StudySession,
    reason: StudySegmentStopReason
  ): string {
    const duration = session.durationMinutes ?? 1;

    if (reason === 'pause') {
      return `Saved ${duration} minute${duration === 1 ? '' : 's'} of study time to your account.`;
    }

    if (reason === 'reset') {
      return `Saved ${duration} minute${duration === 1 ? '' : 's'} of study time before resetting.`;
    }

    return `Saved ${duration} minute${duration === 1 ? '' : 's'} of study time to your account.`;
  }

  private syncDrafts(studyTypes: StudyType[]): void {
    for (const studyType of studyTypes) {
      this.studyTypeDrafts[studyType.id] = studyType.name;
    }
  }
}
