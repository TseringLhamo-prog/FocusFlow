import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {TimerComponent} from './components/timer/timer.component'

import {TimerSettingsComponent} from './components/timer-settings/timer-settings.component'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TimerComponent, TimerSettingsComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'focusflow-ui';
}

//What standalone: true Means This component can exist on its own. It doesn't need to be declared in a module.