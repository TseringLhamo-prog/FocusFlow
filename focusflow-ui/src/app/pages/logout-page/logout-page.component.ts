import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-logout-page',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './logout-page.component.html',
  styleUrl: './logout-page.component.css'
})
export class LogoutPageComponent {
  private readonly router = inject(Router);

  protected hasLoggedOut = false;

  protected logout(): void {
    this.hasLoggedOut = true;
    void this.router.navigate(['/']);
  }
}
