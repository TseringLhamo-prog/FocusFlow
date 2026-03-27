import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { TimerComponent } from './timer.component';
import { TimerService, TimerSettings } from '../../services/timer.service';

describe('TimerComponent', () => {
  let component: TimerComponent;
  let fixture: ComponentFixture<TimerComponent>;
  let settingsSubject: BehaviorSubject<TimerSettings>;

  beforeEach(async () => {
    settingsSubject = new BehaviorSubject<TimerSettings>({
      studyTimer: { minutes: 25, seconds: 0 },
      breakTimer: { minutes: 5, seconds: 0 },
      longBreakTimer: { minutes: 15, seconds: 0 },
      interval: {
        numOfIntervalsForLongBreak: 4,
        numOfStudySessions: 12
      }
    });

    await TestBed.configureTestingModule({
      imports: [TimerComponent],
      providers: [
        {
          provide: TimerService,
          useValue: {
            settings$: settingsSubject.asObservable()
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit study segment events while running a study timer', () => {
    spyOn(component.studySegmentStarted, 'emit');
    spyOn(component.studySegmentStopped, 'emit');

    component.startTimer();
    component.pauseTimer();

    expect(component.studySegmentStarted.emit).toHaveBeenCalled();
    expect(component.studySegmentStopped.emit).toHaveBeenCalledWith('pause');
  });
});
