import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of } from 'rxjs';

import { TimerSettingsComponent } from './timer-settings.component';
import { TimerService, TimerSettings } from '../../services/timer.service';

describe('TimerSettingsComponent', () => {
  let component: TimerSettingsComponent;
  let fixture: ComponentFixture<TimerSettingsComponent>;
  let settingsSubject: BehaviorSubject<TimerSettings>;
  let timerServiceMock: {
    settings$: BehaviorSubject<TimerSettings>;
    loadSettings: jasmine.Spy;
    saveSettings: jasmine.Spy;
  };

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

    timerServiceMock = {
      settings$: settingsSubject,
      loadSettings: jasmine.createSpy('loadSettings').and.returnValue(of(settingsSubject.value)),
      saveSettings: jasmine.createSpy('saveSettings').and.callFake((settings: TimerSettings) => {
        settingsSubject.next(settings);
        return of(settings);
      })
    };

    await TestBed.configureTestingModule({
      imports: [TimerSettingsComponent],
      providers: [{ provide: TimerService, useValue: timerServiceMock }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimerSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save timer settings through the service', () => {
    component.studyMinutes = 45;
    component.breakMinutes = 7;
    component.longBreakMinutes = 18;
    component.intervalCount = 5;

    component.saveSettings();

    expect(timerServiceMock.saveSettings).toHaveBeenCalledWith({
      studyTimer: { minutes: 45, seconds: 0 },
      breakTimer: { minutes: 7, seconds: 0 },
      longBreakTimer: { minutes: 18, seconds: 0 },
      interval: {
        numOfIntervalsForLongBreak: 5,
        numOfStudySessions: 12
      }
    });
    expect(component.saveMessage).toContain('Settings saved');
  });
});
