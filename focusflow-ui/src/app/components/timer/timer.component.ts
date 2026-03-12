import { Component } from '@angular/core';



//Here we have a type TimerSettings that contains varibales that have specific types.  
 type TimerSettings = {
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


@Component({
  selector: 'app-timer',
  standalone: true,
  imports: [],
  templateUrl: './timer.component.html',
  styleUrl: './timer.component.css'
})
export class TimerComponent {


   settings: TimerSettings = {
    studyTimer: { minutes: 1, seconds: 0 },
    breakTimer: { minutes: 1, seconds: 0 },
    longBreakTimer: { minutes: 1, seconds: 0 },
    interval: {
      numOfIntervalsForLongBreak: 2,
      numOfStudySessions: 12
    }
  };

  minutes = this.settings.studyTimer.minutes;
  seconds = this.settings.studyTimer.seconds;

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



}
