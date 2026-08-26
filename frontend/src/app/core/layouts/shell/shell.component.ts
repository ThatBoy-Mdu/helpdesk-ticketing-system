import { Component, inject } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';

import { AuthService } from '../../../features/auth/services/auth.service';
import { NotificationsService } from '../../../features/notifications/services/notifications.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent {
  private readonly authService =
    inject(AuthService);

  private readonly router =
    inject(Router);

  private readonly notificationsService =
    inject(NotificationsService);

  readonly currentUser =
    this.authService.currentUser;

  readonly unreadNotificationCount =
    this.notificationsService.unreadCount;

  constructor() {
    this.notificationsService.loadUnreadCount();
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}