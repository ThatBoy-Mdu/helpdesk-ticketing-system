import { Ticket } from '../entities/ticket.entity';

export interface PaginatedTickets {
  data: Ticket[];

  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}