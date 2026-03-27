import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { TimerService, TimerSettings } from '../../services/timer.service';

@Component({
  selector: 'app-timer-settings',
  imports: [CommonModule, FormsModule],
  standalone:true,
  templateUrl: './timer-settings.component.html',
  styleUrl: './timer-settings.component.css'
})

export class TimerSettingsComponent {
  private settingsSubscription?: Subscription;

  settings!: TimerSettings;

  studyMinutes!: number;
  breakMinutes!: number;
  longBreakMinutes!: number;
  intervalCount!: number;
  saveMessage = '';
  saveMessageTone: 'success' | 'error' = 'success';
  isSaving = false;

  constructor(private timerService: TimerService) {}

  ngOnInit() {
    this.settingsSubscription = new Subscription();

    this.settingsSubscription.add(this.timerService.settings$.subscribe((settings) => {
      this.settings = settings;
      this.studyMinutes = settings.studyTimer.minutes;
      this.breakMinutes = settings.breakTimer.minutes;
      this.longBreakMinutes = settings.longBreakTimer.minutes;
      this.intervalCount = settings.interval.numOfIntervalsForLongBreak;
    }));

    this.settingsSubscription.add(this.timerService.loadSettings().subscribe({
      error: () => {
        this.saveMessageTone = 'error';
        this.saveMessage = 'We could not load your saved timer settings right now.';
      }
    }));
  }

  saveSettings() {
    if (!this.settings) {
      return;
    }

    const newSettings: TimerSettings = {
      studyTimer: {
        minutes: this.normalizePositiveValue(this.studyMinutes, this.settings.studyTimer.minutes),
        seconds: 0
      },
      breakTimer: {
        minutes: this.normalizePositiveValue(this.breakMinutes, this.settings.breakTimer.minutes),
        seconds: 0
      },
      longBreakTimer: {
        minutes: this.normalizePositiveValue(this.longBreakMinutes, this.settings.longBreakTimer.minutes),
        seconds: 0
      },
      interval: {
        numOfIntervalsForLongBreak: this.normalizePositiveValue(
          this.intervalCount,
          this.settings.interval.numOfIntervalsForLongBreak
        ),
        numOfStudySessions: this.settings.interval.numOfStudySessions
      }
    };

    this.isSaving = true;
    this.saveMessage = '';

    this.timerService.saveSettings(newSettings).subscribe({
      next: () => {
        this.isSaving = false;
        this.saveMessageTone = 'success';
        this.saveMessage = 'Settings saved to the database for your account.';
      },
      error: () => {
        this.isSaving = false;
        this.saveMessageTone = 'error';
        this.saveMessage = 'We could not save your settings right now. Please try again.';
      }
    });
  }

  ngOnDestroy(): void {
    this.settingsSubscription?.unsubscribe();
  }

  private normalizePositiveValue(value: number, fallback: number): number {
    const normalized = Math.floor(Number(value));

    if (!Number.isFinite(normalized) || normalized < 1) {
      return fallback;
    }

    return normalized;
  }
}
