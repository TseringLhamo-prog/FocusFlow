import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'FocusFlow' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('FocusFlow');
  });

  it('should render the public landing shell at the root route', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('FocusFlow');
    expect(compiled.querySelector('.auth-shell')).not.toBeNull();
    expect(compiled.querySelectorAll('.nav-link').length).toBe(0);
  });

  it('should keep the authenticated navigation items for app routes', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.navigationItems.length).toBe(5);
  });
});
