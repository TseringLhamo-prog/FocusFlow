import { Component } from '@angular/core';
import { TimerService, TimerSettings } from '../../services/timer.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [],
  templateUrl: './timer.component.html',
  styleUrl: './timer.component.css'
})

export class TimerComponent {
  subscription!: Subscription;

  constructor(private timerService: TimerService) {}

  settings!: TimerSettings;

  minutes: number = 30;
  seconds: number = 59;

  ngOnInit() {
    this.subscription = this.timerService.settings$.subscribe((settings) => {
      this.settings = settings;

      if (!this.isRunning) {
        this.minutes = settings.studyTimer.minutes;
        this.seconds = settings.studyTimer.seconds;
      }
    });
  }

  mode: 'study' | 'break' | 'longBreak' = 'study';

  sessionCount = 0;

  intervalId: any;
  isRunning = false;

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

  startTimer() {
    if (this.isRunning) return;

    this.isRunning = true;

    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  pauseTimer() {
    clearInterval(this.intervalId);
    this.isRunning = false;
  }

  resetTimer() {
    clearInterval(this.intervalId);
    this.isRunning = false;

    this.mode = 'study';
    this.sessionCount = 0;

    this.minutes = this.settings.studyTimer.minutes;
    this.seconds = this.settings.studyTimer.seconds;
  }

  tick() {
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

  handleTimerComplete() {
    if (this.mode === 'study') {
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
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
