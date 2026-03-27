import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TimerService, TimerSettings } from '../../services/timer.service';

@Component({
  selector: 'app-timer-settings',
  imports: [CommonModule, FormsModule],
  standalone:true,
  templateUrl: './timer-settings.component.html',
  styleUrl: './timer-settings.component.css'
})

export class TimerSettingsComponent {
  settings!: TimerSettings;

  studyMinutes!: number;
  breakMinutes!: number;
  longBreakMinutes!: number;
  intervalCount!: number;
  saveMessage = '';

  constructor(private timerService: TimerService) {}

  ngOnInit() {
    this.settings = this.timerService.getSettings();

    this.studyMinutes = this.settings.studyTimer.minutes;
    this.breakMinutes = this.settings.breakTimer.minutes;
    this.longBreakMinutes = this.settings.longBreakTimer.minutes;
    this.intervalCount = this.settings.interval.numOfIntervalsForLongBreak;
  }

  saveSettings() {
    const newSettings: TimerSettings = {
      studyTimer: {
        minutes: this.studyMinutes,
        seconds: 0
      },
      breakTimer: {
        minutes: this.breakMinutes,
        seconds: 0
      },
      longBreakTimer: {
        minutes: this.longBreakMinutes,
        seconds: 0
      },
      interval: {
        numOfIntervalsForLongBreak: this.intervalCount,
        numOfStudySessions: this.settings.interval.numOfStudySessions
      }
    };

    this.timerService.updateSettings(newSettings);
    this.saveMessage = 'Settings saved. Your next timer cycle will use these values.';
  }

}
