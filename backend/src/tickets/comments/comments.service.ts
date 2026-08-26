import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TicketComment } from './entities/ticket-comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';

import { Ticket } from '../entities/ticket.entity';
import { UserRole } from '../../common/enums/user-role.enum';

import { AuditLogsService } from '../../audit-logs/audit-logs.service';
import { AuditAction } from '../../common/enums/audit-action.enum';

import { NotificationsService } from '../../notifications/notifications.service';
import { NotificationType } from '../../common/enums/notification-type.enum';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(TicketComment)
    private readonly commentsRepository: Repository<TicketComment>,

    @InjectRepository(Ticket)
    private readonly ticketsRepository: Repository<Ticket>,

    private readonly auditLogsService: AuditLogsService,
    
    private readonly notificationsService: NotificationsService,
) {}

  async create(
    ticketId: string,
    userId: string,
    role: UserRole,
    createCommentDto: CreateCommentDto,
): Promise<TicketComment> {
    try {
      const ticket = await this.findTicket(ticketId);

      this.assertTicketAccess(ticket, userId, role);

      const comment = this.commentsRepository.create({
        ticketId: ticket.id,
        userId,
        comment: createCommentDto.comment.trim(),
      });

      const savedComment =
        await this.commentsRepository.save(comment);
        
        await this.auditLogsService.record({
            action: AuditAction.ADD_COMMENT,
            entity: 'TicketComment',
            entityId: savedComment.id,
            actorId: userId,
            metadata: {
                ticketId: ticket.id,
            },
        });

        if (
            role === UserRole.EMPLOYEE &&
            ticket.technicianId
        ) {
            
            await this.notificationsService.create(
                ticket.technicianId,
                NotificationType.TICKET_COMMENT_ADDED,
                'New Ticket Comment',
                `A new comment was added to ticket "${ticket.title}".`,
                ticket.id,
            );
        }
        
        if (role === UserRole.TECHNICIAN) {
            await this.notificationsService.create(
            ticket.employeeId,
            NotificationType.TICKET_COMMENT_ADDED,
            'New Ticket Comment',
            `A new comment was added to your ticket "${ticket.title}".`,
            ticket.id,
        );
    }
    
    if (role === UserRole.ADMIN) {
        await this.notificationsService.create(
        ticket.employeeId,
        NotificationType.TICKET_COMMENT_ADDED,
        'New Ticket Comment',
        `A new comment was added to your ticket "${ticket.title}".`,
        ticket.id,
    );
    
    if (ticket.technicianId) {
        await this.notificationsService.create(
        ticket.technicianId,
        NotificationType.TICKET_COMMENT_ADDED,
        'New Ticket Comment',
        `A new comment was added to ticket "${ticket.title}".`,
        ticket.id,
    );
}
}
        
        return savedComment;

    } catch (error) {
        if (
            error instanceof NotFoundException ||
            error instanceof ForbiddenException
        ) {
            throw error;
        }
        
        throw new InternalServerErrorException(
            'Failed to create comment',
        );
    }
}

  async findAll(
    ticketId: string,
    userId: string,
    role: UserRole,
  ): Promise<TicketComment[]> {
    try {
      const ticket = await this.findTicket(ticketId);

      this.assertTicketAccess(ticket, userId, role);

      return await this.commentsRepository.find({
        where: {
          ticketId,
        },
        relations: {
          user: true,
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
        'Failed to retrieve comments',
      );
    }
  }

  private async findTicket(
    ticketId: string,
  ): Promise<Ticket> {
    const ticket = await this.ticketsRepository.findOne({
      where: {
        id: ticketId,
      },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return ticket;
  }

  private assertTicketAccess(
    ticket: Ticket,
    userId: string,
    role: UserRole,
  ): void {
    if (role === UserRole.ADMIN) {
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
      'You are not allowed to access comments for this ticket',
    );
  }
}