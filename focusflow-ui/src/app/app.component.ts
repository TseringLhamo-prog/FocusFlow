import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

type NavigationItem = {
  label: string;
  path: string;
  description: string;
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly router = inject(Router);

  readonly title = 'FocusFlow';
  readonly navigationItems: NavigationItem[] = [
    {
      label: 'Timer',
      path: '/timer',
      description: 'Run your next focus session.'
    },
    {
      label: 'Settings',
      path: '/settings',
      description: 'Adjust your study rhythm.'
    },
    {
      label: 'Insights',
      path: '/insights',
      description: 'Review progress and streaks.'
    },
    {
      label: 'Group Chat',
      path: '/group-chat',
      description: 'Coordinate with your study circle.'
    },
    {
      label: 'Logout',
      path: '/logout',
      description: 'Exit your session intentionally.'
    }
  ];

  get isPublicRoute(): boolean {
    const currentPath = this.router.url.split('?')[0];

    return currentPath === '/' || currentPath === '/login' || currentPath === '/logout';
  }
}
