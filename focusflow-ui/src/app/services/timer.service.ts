import { Injectable } from '@angular/core';
import { timer } from 'rxjs';
import { BehaviorSubject } from 'rxjs';


//Here we have a type TimerSettings that contains variables that have specific types.
export type TimerSettings = {
  studyTimer: {
    minutes: number;
    seconds: number;
  };

  breakTimer: {
    minutes: number;
    seconds: number;
  };

  longBreakTimer: {
    minutes: number;
    seconds: number;
  };

  interval: {
    numOfIntervalsForLongBreak: number;
    numOfStudySessions: number;
  };
};




@Injectable({
  providedIn: 'root'
})
export class TimerService {


private settingsSubject = new BehaviorSubject<TimerSettings>({
    studyTimer: { minutes: 25, seconds: 0 },
    breakTimer: { minutes: 5, seconds: 0 },
    longBreakTimer: { minutes: 15, seconds: 0 },
    interval: {
      numOfIntervalsForLongBreak: 4,
      numOfStudySessions: 12
    }
  });

  

   settings$ = this.settingsSubject.asObservable();

  getSettings(): TimerSettings {
    return this.settingsSubject.value;
  }

  updateSettings(newSettings: TimerSettings) {
    this.settingsSubject.next(newSettings);
  }
  }













// In Angular, a service is a class used to store shared logic or data that multiple components can use.