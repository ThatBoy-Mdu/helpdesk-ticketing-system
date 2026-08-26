import { TicketPriority } from './ticket-priority.enum';
import { TicketStatus } from './ticket-status.enum';

export interface TicketUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface TicketCategory {
  id: string;
  name: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;

  categoryId: string;
  category: TicketCategory;

  employeeId: string;
  employee: TicketUser;

  technicianId: string | null;
  technician: TicketUser | null;

  resolvedAt: string | null;
  closedAt: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTickets {
  data: Ticket[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TicketQuery {
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: string;
  technicianId?: string;
  employeeId?: string;
  page?: number;
  limit?: number;
}