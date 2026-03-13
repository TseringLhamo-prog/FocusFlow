import { Component } from '@angular/core';
import { TimerService, TimerSettings } from '../../services/timer.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [],
  templateUrl: './timer.component.html',
  styleUrl: './timer.component.css'
})

export class TimerComponent {

// This uses parameter property a typescript short cut 

subscription!: Subscription;

  constructor(private timerService: TimerService ){}



  // Store the settings from the service so all methods can access them
  //! means that Definite Assignment Assertion, that it will be assigned later 
  settings!: TimerSettings;

  minutes:number= 30;
  seconds:number = 59;

  // We usually put setup logic in ngOnInit. ngOnInit() runs during the initialize step.
  ngOnInit(){
this.subscription = this.timerService.settings$.subscribe(settings => {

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

  startTimer() {
    if (this.isRunning) return;

    this.isRunning = true;

    //Every time you call setInterval() JavaScript creates a timer and returns an ID for it.
    // Here we call this.tick() every 1 seconds
    //setInterval() creates the timer
    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  pauseTimer() {
    //Clear Interval pauses the timer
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

  // This is what updates the timer 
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

    // when the mode is study it can either become longbreak or break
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

    } 

    //When its mode is not study then it can only become study 
    else {

      this.mode = 'study';
      this.minutes = this.settings.studyTimer.minutes;
      this.seconds = this.settings.studyTimer.seconds;

    }

  }
ngOnDestroy() {
  this.subscription.unsubscribe();
}
}
