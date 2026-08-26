import {
  inject,
  Injectable,
  signal,
} from '@angular/core';
import {
  HttpClient,
} from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Notification } from '../models/notification.model';

export interface UnreadNotificationCount {
  count: number;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/notifications`;

  readonly unreadCount = signal(0);

  findAll(): Observable<Notification[]> {
    return this.http.get<Notification[]>(
      this.apiUrl,
    );
  }

  getUnreadCount(): Observable<UnreadNotificationCount> {
    return this.http.get<UnreadNotificationCount>(
      `${this.apiUrl}/unread-count`,
    );
  }

  loadUnreadCount(): void {
    this.getUnreadCount().subscribe({
      next: (response) => {
        this.unreadCount.set(response.count);
      },
    });
  }

  markAsRead(
    notificationId: string,
  ): Observable<Notification> {
    return this.http.patch<Notification>(
      `${this.apiUrl}/${notificationId}/read`,
      {},
    );
  }

  markAllAsRead(): Observable<{
    message: string;
  }> {
    return this.http.patch<{
      message: string;
    }>(
      `${this.apiUrl}/read-all`,
      {},
    );
  }

  decrementUnreadCount(): void {
    this.unreadCount.update((count) =>
      Math.max(0, count - 1),
    );
  }

  clearUnreadCount(): void {
    this.unreadCount.set(0);
  }
}