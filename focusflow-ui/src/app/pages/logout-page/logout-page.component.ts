import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-logout-page',
  standalone: true,
  imports: [],
  templateUrl: './logout-page.component.html',
  styleUrl: './logout-page.component.css'
})
export class LogoutPageComponent {
  private readonly location = inject(Location);
  private readonly userService = inject(UserService);

  protected hasLoggedOut = false;

  protected goBack(): void {
    this.location.back();
  }

  protected logout(): void {
    this.hasLoggedOut = true;
    this.userService.logout();
  }
}
