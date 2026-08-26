import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { NotificationsService } from './notifications.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

@ApiTags('Notifications')
@ApiBearerAuth('access-token')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get current user notifications',
  })
  @ApiResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
  })
  async findAll(@Req() request: any) {
    return this.notificationsService.findAllForUser(
      request.user.id,
    );
  }

  @Get('unread-count')
  @ApiOperation({
    summary: 'Get unread notification count',
  })
  @ApiResponse({
    status: 200,
    description: 'Unread notification count retrieved successfully',
  })
  async getUnreadCount(@Req() request: any) {
    const count =
      await this.notificationsService.getUnreadCount(
        request.user.id,
      );

    return {
      count,
    };
  }

  @Patch(':id/read')
  @ApiOperation({
    summary: 'Mark a notification as read',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification marked as read',
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found',
  })
  async markAsRead(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() request: any,
  ) {
    return this.notificationsService.markAsRead(
      id,
      request.user.id,
    );
  }

  @Patch('read-all')
  @ApiOperation({
    summary: 'Mark all notifications as read',
  })
  @ApiResponse({
    status: 200,
    description: 'All notifications marked as read',
  })
  async markAllAsRead(@Req() request: any) {
    await this.notificationsService.markAllAsRead(
      request.user.id,
    );

    return {
      message: 'All notifications marked as read',
    };
  }
}