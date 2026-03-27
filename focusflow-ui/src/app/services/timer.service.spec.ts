import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TimerService } from './timer.service';
import { buildBackendUrl } from '../core/config/auth.config';

describe('TimerService', () => {
  let service: TimerService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(TimerService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load timer settings from the backend', () => {
    const savedSettings = {
      studyTimer: { minutes: 45, seconds: 0 },
      breakTimer: { minutes: 7, seconds: 0 },
      longBreakTimer: { minutes: 18, seconds: 0 },
      interval: {
        numOfIntervalsForLongBreak: 5,
        numOfStudySessions: 12
      }
    };

    service.loadSettings().subscribe();

    const request = httpTestingController.expectOne(buildBackendUrl('/api/timer-settings/me'));

    expect(request.request.method).toBe('GET');
    expect(request.request.withCredentials).toBeTrue();

    request.flush(savedSettings);

    expect(service.getSettings()).toEqual(savedSettings);
  });

  it('should save timer settings through the backend', () => {
    const newSettings = {
      studyTimer: { minutes: 50, seconds: 0 },
      breakTimer: { minutes: 10, seconds: 0 },
      longBreakTimer: { minutes: 20, seconds: 0 },
      interval: {
        numOfIntervalsForLongBreak: 3,
        numOfStudySessions: 8
      }
    };

    service.saveSettings(newSettings).subscribe();

    const request = httpTestingController.expectOne(buildBackendUrl('/api/timer-settings/me'));

    expect(request.request.method).toBe('PUT');
    expect(request.request.withCredentials).toBeTrue();

    request.flush(newSettings);

    expect(service.getSettings()).toEqual(newSettings);
  });
});
