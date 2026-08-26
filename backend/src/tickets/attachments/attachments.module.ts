import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TicketAttachment } from './entities/ticket-attachment.entity';
import { AttachmentsController } from './attachments.controller';
import { AttachmentsService } from './attachments.service';

import { Ticket } from '../entities/ticket.entity';

import { LocalStorageService } from '../../common/storage/local-storage.service';
import { StorageService } from '../../common/storage/storage.service';

import { AuditLogsModule } from '../../audit-logs/audit-logs.module';

import { NotificationsModule } from '../../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TicketAttachment,
      Ticket,
    ]),
    AuditLogsModule,
    NotificationsModule,
  ],
  controllers: [
    AttachmentsController,
  ],
  providers: [
    AttachmentsService,
    LocalStorageService,
    {
      provide: StorageService,
      useExisting: LocalStorageService,
    },
  ],
  exports: [
    AttachmentsService,
  ],
})
export class AttachmentsModule {}