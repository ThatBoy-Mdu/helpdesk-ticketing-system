import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ticket } from '../tickets/entities/ticket.entity';
import { TicketStatus } from '../common/enums/ticket-status.enum';
import { TicketPriority } from '../common/enums/ticket-priority.enum';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketsRepository: Repository<Ticket>,
  ) {}

  async getSummary(
    userId: string,
    role: UserRole,
  ): Promise<Record<string, number>> {
    try {
      const query = this.ticketsRepository
        .createQueryBuilder('ticket');

      if (role === UserRole.EMPLOYEE) {
        query.where('ticket.employeeId = :userId', {
          userId,
        });
      }

      if (role === UserRole.TECHNICIAN) {
        query.where('ticket.technicianId = :userId', {
          userId,
        });
      }

      if (role === UserRole.ADMIN) {
        query.where('1 = 1');
      }

      const [
        totalTickets,
        openTickets,
        assignedTickets,
        inProgressTickets,
        onHoldTickets,
        resolvedTickets,
        closedTickets,
        rejectedTickets,
        unassignedTickets,
        highPriorityTickets,
        criticalPriorityTickets,
      ] = await Promise.all([
        this.count(query, 'totalTickets'),

        this.count(
          query,
          'openTickets',
          TicketStatus.OPEN,
        ),

        this.count(
          query,
          'assignedTickets',
          TicketStatus.ASSIGNED,
        ),

        this.count(
          query,
          'inProgressTickets',
          TicketStatus.IN_PROGRESS,
        ),

        this.count(
          query,
          'onHoldTickets',
          TicketStatus.ON_HOLD,
        ),

        this.count(
          query,
          'resolvedTickets',
          TicketStatus.RESOLVED,
        ),

        this.count(
          query,
          'closedTickets',
          TicketStatus.CLOSED,
        ),

        this.count(
          query,
          'rejectedTickets',
          TicketStatus.REJECTED,
        ),

        this.countUnassigned(query),

        this.countPriority(
          query,
          TicketPriority.HIGH,
        ),

        this.countPriority(
          query,
          TicketPriority.CRITICAL,
        ),
      ]);

      return {
        totalTickets,
        openTickets,
        assignedTickets,
        inProgressTickets,
        onHoldTickets,
        resolvedTickets,
        closedTickets,
        rejectedTickets,
        unassignedTickets,
        highPriorityTickets,
        criticalPriorityTickets,
      };
    } catch {
      throw new InternalServerErrorException(
        'Failed to retrieve dashboard summary',
      );
    }
  }

  private async count(
    baseQuery: ReturnType<
      Repository<Ticket>['createQueryBuilder']
    >,
    key: string,
    status?: TicketStatus,
  ): Promise<number> {
    const query = baseQuery.clone();

    if (status) {
      query.andWhere('ticket.status = :status', {
        status,
      });
    }

    return query.getCount();
  }

  private async countUnassigned(
    baseQuery: ReturnType<
      Repository<Ticket>['createQueryBuilder']
    >,
  ): Promise<number> {
    return baseQuery
      .clone()
      .andWhere('ticket.technicianId IS NULL')
      .getCount();
  }

  private async countPriority(
    baseQuery: ReturnType<
      Repository<Ticket>['createQueryBuilder']
    >,
    priority: TicketPriority,
  ): Promise<number> {
    return baseQuery
      .clone()
      .andWhere('ticket.priority = :priority', {
        priority,
      })
      .getCount();
  }
}