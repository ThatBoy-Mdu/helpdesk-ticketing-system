import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';

import { TicketAttachment } from './entities/ticket-attachment.entity';
import { Ticket } from '../entities/ticket.entity';
import { UserRole } from '../../common/enums/user-role.enum';
import { StorageService } from '../../common/storage/storage.service';
import { StorageFile } from '../../common/storage/storage-file.interface';

import { AuditLogsService } from '../../audit-logs/audit-logs.service';
import { AuditAction } from '../../common/enums/audit-action.enum';

import { NotificationsService } from '../../notifications/notifications.service';
import { NotificationType } from '../../common/enums/notification-type.enum';

@Injectable()
export class AttachmentsService {
  constructor(
    @InjectRepository(TicketAttachment)
    private readonly attachmentsRepository: Repository<TicketAttachment>,

    @InjectRepository(Ticket)
    private readonly ticketsRepository: Repository<Ticket>,

    private readonly storageService: StorageService,

    private readonly auditLogsService: AuditLogsService,

    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    ticketId: string,
    userId: string,
    role: UserRole,
    file: StorageFile,
  ): Promise<TicketAttachment> {
    try {
      const ticket =
        await this.findTicket(ticketId);

      this.assertTicketAccess(
        ticket,
        userId,
        role,
      );

      const storedName =
        `${randomUUID()}-${file.originalname}`;

      const fileKey =
        `${ticketId}/${storedName}`;

      await this.storageService.upload(
        fileKey,
        file,
      );

      const attachment =
        this.attachmentsRepository.create({
          ticketId,
          uploadedById: userId,
          originalName:
            file.originalname,
          storedName,
          filePath: fileKey,
          mimeType: file.mimetype,
          size: file.size,
        });

      const savedAttachment =
        await this.attachmentsRepository.save(
          attachment,
        );

      await this.auditLogsService.record({
        action:
          AuditAction.UPLOAD_ATTACHMENT,
        entity: 'TicketAttachment',
        entityId:
          savedAttachment.id,
        actorId: userId,
        metadata: {
          ticketId,
          originalName:
            savedAttachment.originalName,
          mimeType:
            savedAttachment.mimeType,
          size:
            savedAttachment.size,
        },
      });

      if (
        role === UserRole.EMPLOYEE &&
        ticket.technicianId
      ) {
        await this.notificationsService.create(
          ticket.technicianId,
          NotificationType.TICKET_ATTACHMENT_UPLOADED,
          'New Ticket Attachment',
          `A new attachment was uploaded to ticket "${ticket.title}".`,
          ticket.id,
        );
      }

      if (
        role === UserRole.TECHNICIAN
      ) {
        await this.notificationsService.create(
          ticket.employeeId,
          NotificationType.TICKET_ATTACHMENT_UPLOADED,
          'New Ticket Attachment',
          `A new attachment was uploaded to your ticket "${ticket.title}".`,
          ticket.id,
        );
      }

      if (
        role === UserRole.ADMIN
      ) {
        await this.notificationsService.create(
          ticket.employeeId,
          NotificationType.TICKET_ATTACHMENT_UPLOADED,
          'New Ticket Attachment',
          `A new attachment was uploaded to your ticket "${ticket.title}".`,
          ticket.id,
        );

        if (ticket.technicianId) {
          await this.notificationsService.create(
            ticket.technicianId,
            NotificationType.TICKET_ATTACHMENT_UPLOADED,
            'New Ticket Attachment',
            `A new attachment was uploaded to ticket "${ticket.title}".`,
            ticket.id,
          );
        }
      }

      const attachmentWithUploader =
        await this.attachmentsRepository.findOne({
          where: {
            id: savedAttachment.id,
          },
          relations: {
            uploadedBy: true,
          },
        });

      if (!attachmentWithUploader) {
        throw new NotFoundException(
          'Created attachment not found',
        );
      }

      return attachmentWithUploader;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to create attachment',
      );
    }
  }

  async findAll(
    ticketId: string,
    userId: string,
    role: UserRole,
  ): Promise<TicketAttachment[]> {
    try {
      const ticket =
        await this.findTicket(ticketId);

      this.assertTicketAccess(
        ticket,
        userId,
        role,
      );

      return await this.attachmentsRepository.find({
        where: {
          ticketId,
        },
        relations: {
          uploadedBy: true,
        },
        order: {
          createdAt: 'ASC',
        },
      });
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to retrieve attachments',
      );
    }
  }

  async download(
    ticketId: string,
    attachmentId: string,
    userId: string,
    role: UserRole,
  ): Promise<{
    buffer: Buffer;
    originalName: string;
    mimeType: string;
  }> {
    try {
      const ticket =
        await this.findTicket(ticketId);

      this.assertTicketAccess(
        ticket,
        userId,
        role,
      );

      const attachment =
        await this.attachmentsRepository.findOne({
          where: {
            id: attachmentId,
            ticketId,
          },
        });

      if (!attachment) {
        throw new NotFoundException(
          'Attachment not found',
        );
      }

      const buffer =
        await this.storageService.download(
          attachment.filePath,
        );

      return {
        buffer,
        originalName:
          attachment.originalName,
        mimeType:
          attachment.mimeType,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to download attachment',
      );
    }
  }

  async remove(
    ticketId: string,
    attachmentId: string,
    userId: string,
    role: UserRole,
  ): Promise<void> {
    try {
      const ticket =
        await this.findTicket(ticketId);

      this.assertTicketAccess(
        ticket,
        userId,
        role,
      );

      const attachment =
        await this.attachmentsRepository.findOne({
          where: {
            id: attachmentId,
            ticketId,
          },
        });

      if (!attachment) {
        throw new NotFoundException(
          'Attachment not found',
        );
      }

      const deletedAttachmentId =
        attachment.id;

      const attachmentMetadata = {
        ticketId:
          attachment.ticketId,

        originalName:
          attachment.originalName,

        storedName:
          attachment.storedName,

        mimeType:
          attachment.mimeType,

        size:
          attachment.size,

        filePath:
          attachment.filePath,
      };

      await this.storageService.delete(
        attachment.filePath,
      );

      await this.attachmentsRepository.remove(
        attachment,
      );

      await this.auditLogsService.record({
        action:
          AuditAction.DELETE_ATTACHMENT,
        entity: 'TicketAttachment',
        entityId:
          deletedAttachmentId,
        actorId: userId,
        metadata:
          attachmentMetadata,
      });
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to delete attachment',
      );
    }
  }

  private async findTicket(
    ticketId: string,
  ): Promise<Ticket> {
    const ticket =
      await this.ticketsRepository.findOne({
        where: {
          id: ticketId,
        },
      });

    if (!ticket) {
      throw new NotFoundException(
        'Ticket not found',
      );
    }

    return ticket;
  }

  private assertTicketAccess(
    ticket: Ticket,
    userId: string,
    role: UserRole,
  ): void {
    if (
      role === UserRole.ADMIN
    ) {
      return;
    }

    if (
      role === UserRole.EMPLOYEE &&
      ticket.employeeId === userId
    ) {
      return;
    }

    if (
      role === UserRole.TECHNICIAN &&
      ticket.technicianId === userId
    ) {
      return;
    }

    throw new ForbiddenException(
      'You are not allowed to access attachments for this ticket',
    );
  }
}