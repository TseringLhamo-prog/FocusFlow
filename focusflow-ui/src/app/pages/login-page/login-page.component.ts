import { Component } from '@angular/core';
import { getGoogleAuthorizationUrl } from '../../core/config/auth.config';

type Feature = {
  title: string;
  description: string;
};

@Component({
  selector: 'app-login-page',
  standalone: true,
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent {
  protected readonly features: Feature[] = [
    {
      title: 'Focus Timer',
      description: 'Run structured study sessions with built-in work and break cycles.'
    },
    {
      title: 'Study Streaks',
      description: 'Build consistency over time and stay motivated by daily progress.'
    },
    {
      title: 'Insights',
      description: 'Review your study patterns and see how your habits are improving.'
    },
    {
      title: 'Group Chat',
      description: 'Stay accountable with classmates, friends, or your study circle.'
    }
  ];

  protected continueWithGoogle(): void {
    window.location.assign(getGoogleAuthorizationUrl());
  }
}
