import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ticket } from './entities/ticket.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { AssignTicketDto } from './dto/assign-ticket.dto';

import { User } from '../users/entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { TicketStatus } from '../common/enums/ticket-status.enum';

import { GetTicketsQueryDto } from './dto/get-tickets-query.dto';
import { PaginatedTickets } from './interfaces/paginated-tickets.interface';

import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { AuditAction } from '../common/enums/audit-action.enum';

import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '../common/enums/notification-type.enum';

import { Category } from '../categories/entities/category.entity';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketsRepository: Repository<Ticket>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,

    private readonly auditLogsService: AuditLogsService,

    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    employeeId: string,
    createTicketDto: CreateTicketDto,
  ): Promise<Ticket> {
    try {
      const employee = await this.usersRepository.findOne({
        where: {
          id: employeeId,
        },
      });

      if (!employee) {
        throw new NotFoundException('Employee not found');
      }

      if (!employee.isActive) {
        throw new ForbiddenException('Inactive users cannot create tickets');
      }

      const category = await this.categoriesRepository.findOne({
  where: {
    id: createTicketDto.categoryId,
    isActive: true,
  },
});

if (!category) {
  throw new NotFoundException(
    'Category not found or inactive',
  );
}

const ticket = this.ticketsRepository.create({
  title: createTicketDto.title,
  description: createTicketDto.description,
  priority: createTicketDto.priority,
  categoryId: category.id,
  employeeId,
  status: TicketStatus.OPEN,
});
      
      const savedTicket = await this.ticketsRepository.save(ticket);
      
      await this.auditLogsService.record({
        action: AuditAction.CREATE_TICKET,
        entity: 'Ticket',
        entityId: savedTicket.id,
        actorId: employeeId,
        metadata: {
          title: savedTicket.title,
          priority: savedTicket.priority,
          category: category.name,
          categoryId: category.id,
        },
      });

      const admins =
  await this.usersRepository.find({
    where: {
      role: UserRole.ADMIN,
      isActive: true,
    },
  });
  
  await Promise.all(
    admins.map((admin) =>
    this.notificationsService.create(
      admin.id,
      NotificationType.TICKET_CREATED,
      'New Support Ticket',
      `${employee.firstName} ${employee.lastName} created a new ${savedTicket.priority} priority ticket.`,
      savedTicket.id,
    ),
  )
);

      const updatedTicket = await this.ticketsRepository.findOne({
        where: {
          id: savedTicket.id,
        },
        relations: {
          employee: true,
          technician: true,
          category: true,
        },
      });
      
      if (!updatedTicket) {
        throw new NotFoundException(
          'Updated ticket not found',
        );
      }
      
      return updatedTicket;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to create ticket',
      );
    }
  }

  async findAll(
    userId: string,
    role: UserRole,
    queryDto: GetTicketsQueryDto,
  ): Promise<PaginatedTickets> {
    try {
      const {
        search,
        status,
        priority,
        category,
        technicianId,
        employeeId,
        page,
        limit,
      } = queryDto;
      
      const query = this.ticketsRepository
      .createQueryBuilder('ticket')
      .leftJoinAndSelect('ticket.employee', 'employee')
      .leftJoinAndSelect('ticket.technician', 'technician')
      .leftJoinAndSelect('ticket.category', 'category');
      
      if (role === UserRole.EMPLOYEE) {
        query.where(
          'ticket.employeeId = :userId',
          {
            userId,
          },
        );
      }
      
      if (role === UserRole.TECHNICIAN) {
        query.where(
          '(ticket.technicianId = :userId OR (ticket.status = :openStatus AND ticket.technicianId IS NULL))',
          {
            userId,
            openStatus: TicketStatus.OPEN,
          },
        );
      }
      
      if (role === UserRole.ADMIN) {
        query.where('1 = 1');
      }
      
      if (search) {
        query.andWhere(
          '(LOWER(ticket.title) LIKE LOWER(:search) OR LOWER(ticket.description) LIKE LOWER(:search))',
          {
            search: `%${search}%`,
          },
        );
      }
      
      if (status) {
        query.andWhere(
          'ticket.status = :status',
          {
            status,
          },
        );
      }
      
      if (priority) {
        query.andWhere(
          'ticket.priority = :priority',
          {
            priority,
          },
        );
      }
      
      if (category) {
        query.andWhere(
          'LOWER(category.name) = LOWER(:category)',
          {
            category,
          },
        );
      }

      if (technicianId) {
        query.andWhere(
          'ticket.technicianId = :technicianId',
          {
            technicianId,
          },
        );
      }

      if (employeeId) {
        query.andWhere(
          'ticket.employeeId = :employeeId',
          {
            employeeId,
          },
        );
      }
      
      const total = await query.getCount();

      const tickets = await query
      .orderBy(
        'ticket.createdAt',
        'DESC',
      )
      .skip(
        (page - 1) * limit,
      )
      .take(limit)
      .getMany();
      
      return {
        data: tickets,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(
            total / limit,
          ),
        },
      };
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve tickets',
      );
    }
  }

  async findOne(
    ticketId: string,
    userId: string,
    role: UserRole,
  ): Promise<Ticket> {
    try {
      const ticket = await this.ticketsRepository.findOne({
        where: {
          id: ticketId,
        },
        relations: {
          employee: true,
          technician: true,
          category: true,
        },
      });

      if (!ticket) {
        throw new NotFoundException('Ticket not found');
      }

      this.assertTicketAccess(ticket, userId, role);

      return ticket;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Failed to retrieve ticket',
      );
    }
  }

  async update(
    ticketId: string,
    userId: string,
    role: UserRole,
    updateTicketDto: UpdateTicketDto,
  ): Promise<Ticket> {
    try {
      const ticket = await this.findOne(
        ticketId,
        userId,
        role,
      );

    if (
      role !== UserRole.ADMIN &&
      ticket.employeeId !== userId
    ) {
      throw new ForbiddenException(
        'You are not allowed to update this ticket',
      );
    }

    const before = {
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      category: ticket.category,
    };

    if (updateTicketDto.title !== undefined) {
      ticket.title = updateTicketDto.title;
    }

    if (updateTicketDto.description !== undefined) {
      ticket.description =
        updateTicketDto.description;
    }

    if (updateTicketDto.priority !== undefined) {
      ticket.priority = updateTicketDto.priority;
    }

    if (updateTicketDto.categoryId !== undefined) {
      const category =
        await this.categoriesRepository.findOne({
          where: {
            id: updateTicketDto.categoryId,
            isActive: true,
          },
        });

      if (!category) {
        throw new NotFoundException(
          'Category not found or inactive',
        );
      }

      ticket.categoryId = category.id;
    }

    const savedTicket =
      await this.ticketsRepository.save(ticket);

    const updatedTicket =
      await this.ticketsRepository.findOne({
        where: {
          id: savedTicket.id,
        },
        relations: {
          employee: true,
          technician: true,
          category: true,
        },
      });

    if (!updatedTicket) {
      throw new NotFoundException(
        'Updated ticket not found',
      );
    }

    const after = {
      title: updatedTicket.title,
      description: updatedTicket.description,
      priority: updatedTicket.priority,
      category: updatedTicket.category,
    };

    await this.auditLogsService.record({
      action: AuditAction.UPDATE_TICKET,
      entity: 'Ticket',
      entityId: updatedTicket.id,
      actorId: userId,
      metadata: {
        before,
        after,
      },
    });

    return updatedTicket;
  } catch (error) {
    if (
      error instanceof NotFoundException ||
      error instanceof ForbiddenException
    ) {
      throw error;
    }

    throw new InternalServerErrorException(
      'Failed to update ticket',
    );
  }
}

  async assign(
    ticketId: string,
    assignTicketDto: AssignTicketDto,
    adminId: string,
  ): Promise<Ticket> {
    try {
      const ticket = await this.ticketsRepository.findOne({
        where: {
          id: ticketId,
        },
      });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const technician = await this.usersRepository.findOne({
      where: {
        id: assignTicketDto.technicianId,
      },
    });

    if (!technician) {
      throw new NotFoundException('Technician not found');
    }

    if (technician.role !== UserRole.TECHNICIAN) {
      throw new BadRequestException(
        'Selected user is not a technician',
      );
    }

    if (!technician.isActive) {
      throw new BadRequestException(
        'Cannot assign ticket to an inactive technician',
      );
    }

    const previousTechnicianId = ticket.technicianId;

    ticket.technicianId = technician.id;
    ticket.status = TicketStatus.ASSIGNED;

    const savedTicket =
      await this.ticketsRepository.save(ticket);

    await this.auditLogsService.record({
      action: AuditAction.ASSIGN_TICKET,
      entity: 'Ticket',
      entityId: savedTicket.id,
      actorId: adminId,
      metadata: {
        technicianId: technician.id,
        technicianEmail: technician.email,
        previousTechnicianId,
      },
    });

    await this.notificationsService.create(
      technician.id,
      NotificationType.TICKET_ASSIGNED,
      'Ticket Assigned',
      `You have been assigned ticket: ${savedTicket.title}`,
      savedTicket.id,
    );

    return savedTicket;
  } catch (error) {
    if (
      error instanceof NotFoundException ||
      error instanceof BadRequestException
    ) {
      throw error;
    }

    throw new InternalServerErrorException(
      'Failed to assign ticket',
    );
  }
}

  async updateStatus(
    ticketId: string,
    technicianId: string,
    updateStatusDto: UpdateTicketStatusDto,
  ): Promise<Ticket> {
    try {
      const ticket = await this.ticketsRepository.findOne({
        where: {
          id: ticketId,
        },
      });
      
      if (!ticket) {
        throw new NotFoundException('Ticket not found');
      }
      
      if (ticket.technicianId !== technicianId) {
        throw new ForbiddenException(
          'You are not assigned to this ticket',
        );
      }
      
      this.validateStatusTransition(
        ticket.status,
        updateStatusDto.status,
      );
      
      const previousStatus = ticket.status;
      
      ticket.status = updateStatusDto.status;
      
      if (updateStatusDto.status === TicketStatus.RESOLVED) {
        ticket.resolvedAt = new Date();
      }
      
      if (updateStatusDto.status === TicketStatus.CLOSED) {
        ticket.closedAt = new Date();
      }
      
      const savedTicket =
      await this.ticketsRepository.save(ticket);
      
      await this.auditLogsService.record({
        action: AuditAction.UPDATE_TICKET_STATUS,
        entity: 'Ticket',
        entityId: savedTicket.id,
        actorId: technicianId,
        metadata: {
          previousStatus,
          newStatus: savedTicket.status,
        },
      });

      await this.notificationsService.create(
        ticket.employeeId,
        NotificationType.TICKET_STATUS_CHANGED,
        'Ticket Status Updated',
        `Your ticket "${savedTicket.title}" is now ${savedTicket.status}.`,
        savedTicket.id,
      );
      
      return savedTicket;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      
      throw new InternalServerErrorException(
        'Failed to update ticket status',
      );
    }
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
      'You are not allowed to access this ticket',
    );
  }

  private validateStatusTransition(
    currentStatus: TicketStatus,
    newStatus: TicketStatus,
  ): void {
    const allowedTransitions: Record<
      TicketStatus,
      TicketStatus[]
    > = {
      [TicketStatus.OPEN]: [
        TicketStatus.ASSIGNED,
        TicketStatus.REJECTED,
      ],

      [TicketStatus.ASSIGNED]: [
        TicketStatus.IN_PROGRESS,
      ],

      [TicketStatus.IN_PROGRESS]: [
        TicketStatus.ON_HOLD,
        TicketStatus.RESOLVED,
      ],

      [TicketStatus.ON_HOLD]: [
        TicketStatus.IN_PROGRESS,
      ],

      [TicketStatus.RESOLVED]: [
        TicketStatus.CLOSED,
      ],

      [TicketStatus.CLOSED]: [],

      [TicketStatus.REJECTED]: [],
    };

    if (
      !allowedTransitions[currentStatus].includes(newStatus)
    ) {
      throw new BadRequestException(
        `Cannot change ticket status from ${currentStatus} to ${newStatus}`,
      );
    }
  }
}