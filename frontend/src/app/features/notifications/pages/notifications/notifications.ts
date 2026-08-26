import {
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { Notification } from '../../models/notification.model';
import { NotificationsService } from '../../services/notifications.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss',
})
export class Notifications implements OnInit {
  private readonly notificationsService =
    inject(NotificationsService);

  private readonly router = inject(Router);

  readonly notifications =
    signal<Notification[]>([]);

  readonly isLoading = signal(false);

  readonly errorMessage =
    signal<string | null>(null);

  readonly isMarkingAllAsRead =
    signal(false);

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.notificationsService
      .findAll()
      .subscribe({
        next: (notifications) => {
          this.notifications.set(notifications);
          this.isLoading.set(false);
        },
        error: () => {
          this.errorMessage.set(
            'Failed to load notifications.',
          );
          this.isLoading.set(false);
        },
      });
  }

  markAsRead(
    notification: Notification,
  ): void {
    if (notification.isRead) {
      this.openTicket(notification);
      return;
    }

    this.notificationsService
      .markAsRead(notification.id)
      .subscribe({
        next: (updatedNotification) => {
          this.notifications.update(
            (notifications) =>
              notifications.map((item) =>
                item.id === updatedNotification.id
            ? updatedNotification
            : item,
          ),
        );
        
        this.notificationsService
        .decrementUnreadCount();
        
        this.openTicket(updatedNotification);
      },
        error: () => {
          this.errorMessage.set(
            'Failed to mark notification as read.',
          );
        },
      });
    }

  markAllAsRead(): void {
    if (
      this.isMarkingAllAsRead()
    ) {
      return;
    }

    this.isMarkingAllAsRead.set(true);

    this.notificationsService
      .markAllAsRead()
      .subscribe({
        next: () => {
          this.notifications.update(
            (notifications) =>
              notifications.map(
                (notification) => ({
                  ...notification,
                  isRead: true,
                }),
              ),
          );

          this.notificationsService
          .clearUnreadCount();

          this.isMarkingAllAsRead.set(false);
        },
        error: () => {
          this.errorMessage.set(
            'Failed to mark notifications as read.',
          );

          this.isMarkingAllAsRead.set(false);
        },
      });
  }

  openTicket(
    notification: Notification,
  ): void {
    if (!notification.ticketId) {
      return;
    }

    this.router.navigate([
      '/tickets',
      notification.ticketId,
    ]);
  }
}
