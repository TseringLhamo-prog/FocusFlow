import { Component } from '@angular/core';
import { TimerSettingsComponent } from '../../components/timer-settings/timer-settings.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [TimerSettingsComponent],
  templateUrl: './settings-page.component.html',
  styleUrl: './settings-page.component.css'
})
export class SettingsPageComponent {}
