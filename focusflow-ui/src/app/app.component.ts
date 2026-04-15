import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ChatbotPanelComponent } from './components/chatbot-panel/chatbot-panel.component';
import { UserService } from './services/user.service';

type NavigationItem = {
  label: string;
  path: string;
  description: string;
};

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, RouterOutlet, RouterLink, RouterLinkActive, ChatbotPanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);

  readonly title = 'FocusFlow';
  readonly currentUser$ = this.userService.currentUser$;
  protected isChatbotOpen = false;
  readonly navigationItems: NavigationItem[] = [
    {
      label: 'Timer',
      path: '/timer',
      description: 'Run your next focus session.'
    },
    {
      label: 'Insights',
      path: '/insights',
      description: 'Review progress and streaks.'
    },
    {
      label: 'Shared Rooms',
      path: '/group-chat',
      description: 'Join a synchronized study room.'
    },
    {
      label: 'Settings',
      path: '/settings',
      description: 'Adjust your study rhythm.'
    },
    {
      label: 'Logout',
      path: '/logout',
      description: 'Exit your session intentionally.'
    }
  ];

  ngOnInit(): void {
    this.userService.loadCurrentUser().subscribe({
      error: (error) => {
        console.error('Failed to load the current user.', error);
      }
    });
  }

  get isPublicRoute(): boolean {
    const currentPath = this.router.url.split('?')[0];

    return currentPath === '/' || currentPath === '/login' || currentPath === '/logout';
  }

  protected toggleChatbot(): void {
    this.isChatbotOpen = !this.isChatbotOpen;
  }

  protected closeChatbot(): void {
    this.isChatbotOpen = false;
  }
}
