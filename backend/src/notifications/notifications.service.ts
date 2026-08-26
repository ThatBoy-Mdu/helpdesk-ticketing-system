import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Notification } from './entities/notification.entity';
import { NotificationType } from '../common/enums/notification-type.enum';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationsRepository: Repository<Notification>,
  ) {}

  async create(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    ticketId?: string | null,
  ): Promise<Notification> {
    try {
      const notification =
        this.notificationsRepository.create({
          userId,
          type,
          title,
          message,
          ticketId: ticketId ?? null,
          isRead: false,
        });

      return await this.notificationsRepository.save(
        notification,
      );
    } catch {
      throw new InternalServerErrorException(
        'Failed to create notification',
      );
    }
  }

  async findAllForUser(
    userId: string,
  ): Promise<Notification[]> {
    try {
      return await this.notificationsRepository.find({
        where: {
          userId,
        },
        order: {
          createdAt: 'DESC',
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve notifications',
      );
    }
  }

  async getUnreadCount(
    userId: string,
  ): Promise<number> {
    try {
      return await this.notificationsRepository.count({
        where: {
          userId,
          isRead: false,
        },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve unread notification count',
      );
    }
  }

  async markAsRead(
    notificationId: string,
    userId: string,
  ): Promise<Notification> {
    try {
      const notification =
        await this.notificationsRepository.findOne({
          where: {
            id: notificationId,
            userId,
          },
        });

      if (!notification) {
        throw new NotFoundException(
          'Notification not found',
        );
      }

      notification.isRead = true;

      return await this.notificationsRepository.save(
        notification,
      );
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to mark notification as read',
      );
    }
  }

  async markAllAsRead(
    userId: string,
  ): Promise<void> {
    try {
      await this.notificationsRepository.update(
        {
          userId,
          isRead: false,
        },
        {
          isRead: true,
        },
      );
    } catch {
      throw new InternalServerErrorException(
        'Failed to mark notifications as read',
      );
    }
  }
}