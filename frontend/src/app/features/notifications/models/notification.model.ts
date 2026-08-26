import { NotificationType } from './notification-type.enum';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  ticketId: string | null;
  isRead: boolean;
  createdAt: string;
}