import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Subscription, forkJoin, switchMap } from 'rxjs';
import { StudySession, StudySessionService } from '../../services/study-session.service';
import { StreakService } from '../../services/streak.service';
import { AppUser, UserService } from '../../services/user.service';

type InsightCard = {
  label: string;
  value: string;
  detail: string;
};

type CalendarDay = {
  isoDate: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  studyMinutes: number;
  sessionCount: number;
};

@Component({
  selector: 'app-insights-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './insights-page.component.html',
  styleUrl: './insights-page.component.css'
})
export class InsightsPageComponent {
  private readonly router = inject(Router);
  private readonly studySessionService = inject(StudySessionService);
  private readonly streakService = inject(StreakService);
  private readonly userService = inject(UserService);
  private readonly subscriptions = new Subscription();
  private readonly weekdayLabelsValue = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  protected currentUser: AppUser | null = null;
  protected insightCards: InsightCard[] = [];
  protected calendarDays: CalendarDay[] = [];
  protected sessions: StudySession[] = [];
  protected displayedMonth = this.startOfMonth(new Date());
  protected selectedDateIso = this.toIsoDate(new Date());
  protected currentStreak = 0;
  protected isLoading = true;
  protected errorMessage = '';

  ngOnInit(): void {
    this.loadInsights();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  protected get weekdayLabels(): string[] {
    return this.weekdayLabelsValue;
  }

  protected get monthLabel(): string {
    return this.displayedMonth.toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric'
    });
  }

  protected get selectedDayLabel(): string {
    return this.fromIsoDate(this.selectedDateIso).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
  }

  protected get selectedDaySessions(): StudySession[] {
    return this.sessions
      .filter((session) => this.toIsoDate(this.parseSessionDate(session.startTime)) === this.selectedDateIso)
      .sort((left, right) => left.startTime.localeCompare(right.startTime));
  }

  protected goToPreviousMonth(): void {
    this.displayedMonth = this.startOfMonth(
      new Date(this.displayedMonth.getFullYear(), this.displayedMonth.getMonth() - 1, 1)
    );
    this.rebuildCalendar();
    this.rebuildInsightCards();
  }

  protected goToNextMonth(): void {
    this.displayedMonth = this.startOfMonth(
      new Date(this.displayedMonth.getFullYear(), this.displayedMonth.getMonth() + 1, 1)
    );
    this.rebuildCalendar();
    this.rebuildInsightCards();
  }

  protected selectDay(day: CalendarDay): void {
    this.selectedDateIso = day.isoDate;
  }

  protected formatMinutes(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    return `${minutes}m`;
  }

  protected formatSessionWindow(session: StudySession): string {
    const start = this.parseSessionDate(session.startTime);
    const end = this.parseSessionDate(session.endTime ?? session.startTime);

    return `${start.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit'
    })} - ${end.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit'
    })}`;
  }

  protected getSessionHeadline(session: StudySession): string {
    if (session.sessionType === 'study') {
      return session.studyTypeName;
    }

    if (session.sessionType === 'longBreak') {
      return 'Long break';
    }

    return 'Short break';
  }

  private loadInsights(): void {
    this.isLoading = true;
    this.errorMessage = '';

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

            return forkJoin({
              sessions: this.studySessionService.getSessionsByUser(user.id),
              streak: this.streakService.loadStreak(user.id)
            });
          })
        )
        .subscribe({
          next: ({ sessions, streak }) => {
            this.sessions = sessions.filter((session) => !!session.endTime);
            this.currentStreak = streak;
            this.rebuildCalendar();
            this.rebuildInsightCards();
            this.isLoading = false;
          },
          error: () => {
            this.errorMessage = 'We could not load your insights right now.';
            this.isLoading = false;
          }
        })
    );
  }

  private rebuildCalendar(): void {
    const monthStart = this.startOfMonth(this.displayedMonth);
    const gridStart = new Date(monthStart);
    gridStart.setDate(monthStart.getDate() - monthStart.getDay());

    this.calendarDays = Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);

      const isoDate = this.toIsoDate(date);
      const studySessions = this.sessions.filter(
        (session) =>
          session.sessionType === 'study' &&
          this.toIsoDate(this.parseSessionDate(session.startTime)) === isoDate
      );

      return {
        isoDate,
        dayNumber: date.getDate(),
        isCurrentMonth: date.getMonth() === monthStart.getMonth(),
        studyMinutes: studySessions.reduce((total, session) => total + (session.durationMinutes ?? 0), 0),
        sessionCount: studySessions.length
      };
    });

    if (!this.calendarDays.some((day) => day.isoDate === this.selectedDateIso)) {
      this.selectedDateIso = this.toIsoDate(monthStart);
    }
  }

  private rebuildInsightCards(): void {
    const studySessions = this.sessions.filter((session) => session.sessionType === 'study');
    const totalStudyMinutes = studySessions.reduce(
      (total, session) => total + (session.durationMinutes ?? 0),
      0
    );
    const activeDays = new Set(
      studySessions.map((session) => this.toIsoDate(this.parseSessionDate(session.startTime)))
    ).size;
    const monthSessions = studySessions.filter((session) => {
      const sessionDate = this.parseSessionDate(session.startTime);

      return (
        sessionDate.getMonth() === this.displayedMonth.getMonth() &&
        sessionDate.getFullYear() === this.displayedMonth.getFullYear()
      );
    });

    this.insightCards = [
      {
        label: 'Focus hours',
        value: (totalStudyMinutes / 60).toFixed(1),
        detail: `Tracked across ${activeDays} active day${activeDays === 1 ? '' : 's'}.`
      },
      {
        label: 'Study sessions',
        value: `${studySessions.length}`,
        detail: `${monthSessions.length} finished in ${this.monthLabel}.`
      },
      {
        label: 'Current streak',
        value: `${this.currentStreak} day${this.currentStreak === 1 ? '' : 's'}`,
        detail: 'Counts days with at least five minutes of recorded study time.'
      }
    ];
  }

  private startOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private toIsoDate(date: Date): string {
    const pad = (value: number): string => value.toString().padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  private fromIsoDate(isoDate: string): Date {
    const [year, month, day] = isoDate.split('-').map((value) => Number(value));
    return new Date(year, month - 1, day);
  }

  private parseSessionDate(sessionDateTime: string): Date {
    const normalizedDateTime = sessionDateTime.includes('.')
      ? sessionDateTime.slice(0, sessionDateTime.indexOf('.'))
      : sessionDateTime;

    return new Date(normalizedDateTime.replace(' ', 'T'));
  }
}
