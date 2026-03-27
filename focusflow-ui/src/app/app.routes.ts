import { Routes } from '@angular/router';
import { GroupChatPageComponent } from './pages/group-chat-page/group-chat-page.component';
import { InsightsPageComponent } from './pages/insights-page/insights-page.component';
import { LoginPageComponent } from './pages/login-page/login-page.component';
import { LogoutPageComponent } from './pages/logout-page/logout-page.component';
import { SettingsPageComponent } from './pages/settings-page/settings-page.component';
import { TimerPageComponent } from './pages/timer-page/timer-page.component';

export const routes: Routes = [
  {
    path: 'timer',
    component: TimerPageComponent
  },
  {
    path: 'insights',
    component: InsightsPageComponent
  },
  {
    path: 'settings',
    component: SettingsPageComponent
  },
  {
    path: 'group-chat',
    component: GroupChatPageComponent
  },
  {
    path: 'login',
    pathMatch: 'full',
    redirectTo: ''
  },
  {
    path: '',
    pathMatch: 'full',
    component: LoginPageComponent
  },
  {
    path: 'logout',
    component: LogoutPageComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];
