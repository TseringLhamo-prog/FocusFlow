import { Component } from 
'@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-timer-settings',
  imports: [CommonModule, FormsModule],
  standalone:true,
  templateUrl: './timer-settings.component.html',
  styleUrl: './timer-settings.component.css'
})

export class TimerSettingsComponent {

  studyMinutes = 25;
  breakMinutes = 5;
  longBreakMinutes = 15;
  intervalCount = 4;

  saveSettings() {
    console.log("Saved settings:", {
      study: this.studyMinutes,
      break: this.breakMinutes,
      longBreak: this.longBreakMinutes,
      intervals: this.intervalCount
    });
  }

}