import { Component, EventEmitter, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { TimerService, TimerSettings } from '../../services/timer.service';

export type TimerPhase = 'study' | 'break' | 'longBreak';
export type StudySegmentStopReason = 'pause' | 'complete' | 'reset';

@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [],
  templateUrl: './timer.component.html',
  styleUrl: './timer.component.css'
})
export class TimerComponent {
  @Output() readonly studySegmentStarted = new EventEmitter<void>();
  @Output() readonly studySegmentStopped = new EventEmitter<StudySegmentStopReason>();

  private subscription!: Subscription;
  private intervalId: number | null = null;

  constructor(private timerService: TimerService) {}

  settings!: TimerSettings;
  minutes = 30;
  seconds = 59;
  mode: TimerPhase = 'study';
  sessionCount = 0;
  isRunning = false;

  ngOnInit(): void {
    this.subscription = this.timerService.settings$.subscribe((settings) => {
      this.settings = settings;

      if (!this.isRunning) {
        this.minutes = settings.studyTimer.minutes;
        this.seconds = settings.studyTimer.seconds;
      }
    });
  }

  get displaySeconds(): string {
    return this.seconds < 10 ? `0${this.seconds}` : `${this.seconds}`;
  }

  get modeLabel(): string {
    if (this.mode === 'longBreak') {
      return 'Long break';
    }

    if (this.mode === 'break') {
      return 'Short break';
    }

    return 'Focus session';
  }

  startTimer(): void {
    if (this.isRunning) {
      return;
    }

    if (this.mode === 'study') {
      this.studySegmentStarted.emit();
    }

    this.isRunning = true;
    this.intervalId = window.setInterval(() => {
      this.tick();
    }, 1000);
  }

  pauseTimer(): void {
    if (!this.isRunning) {
      return;
    }

    if (this.mode === 'study') {
      this.studySegmentStopped.emit('pause');
    }

    this.clearInterval();
    this.isRunning = false;
  }

  resetTimer(): void {
    if (this.isRunning && this.mode === 'study') {
      this.studySegmentStopped.emit('reset');
    }

    this.clearInterval();
    this.isRunning = false;
    this.mode = 'study';
    this.sessionCount = 0;
    this.minutes = this.settings.studyTimer.minutes;
    this.seconds = this.settings.studyTimer.seconds;
  }

  tick(): void {
    if (this.seconds === 0) {
      if (this.minutes === 0) {
        this.handleTimerComplete();
        return;
      }

      this.minutes--;
      this.seconds = 59;
    } else {
      this.seconds--;
    }
  }

  handleTimerComplete(): void {
    const completedMode = this.mode;

    if (completedMode === 'study') {
      this.studySegmentStopped.emit('complete');
      this.sessionCount++;

      if (this.sessionCount % this.settings.interval.numOfIntervalsForLongBreak === 0) {
        this.mode = 'longBreak';
        this.minutes = this.settings.longBreakTimer.minutes;
        this.seconds = this.settings.longBreakTimer.seconds;
      } else {
        this.mode = 'break';
        this.minutes = this.settings.breakTimer.minutes;
        this.seconds = this.settings.breakTimer.seconds;
      }
    } else {
      this.mode = 'study';
      this.minutes = this.settings.studyTimer.minutes;
      this.seconds = this.settings.studyTimer.seconds;

      if (this.isRunning) {
        this.studySegmentStarted.emit();
      }
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
    this.clearInterval();
  }

  private clearInterval(): void {
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}
