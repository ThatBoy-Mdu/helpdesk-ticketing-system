import { RoleName, TicketPriority, TicketStatus } from './enums';

export * from './enums';

export interface Role {
  id: string;
  name: RoleName;
  description: string | null;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  role: Role;
}

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleName;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  categoryId: string;
  category: Category;
  employeeId: string;
  employee: User;
  technicianId: string | null;
  technician: User | null;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  priority?: TicketPriority;
  categoryId?: string;
}

export interface AssignTicketRequest {
  technicianId: string;
}

export interface UpdateTicketStatusRequest {
  status: TicketStatus;
}

export interface QueryTicketsParams {
  search?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: string;
  technicianId?: string;
  employeeId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
}

export interface Comment {
  id: string;
  ticketId: string;
  userId: string;
  user: User;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  comment: string;
}

export interface Attachment {
  id: string;
  originalName: string;
  storedName: string;
  filePath: string;
  mimeType: string;
  size: string;
  ticketId: string;
  uploadedById: string;
  uploadedBy: User;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  ticketId: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface TechnicianWorkload {
  technicianId: string;
  technicianName: string;
  openTickets: number;
}

export interface DashboardStats {
  totalTickets: number;
  openTickets: number;
  assignedTickets: number;
  inProgressTickets: number;
  onHoldTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  rejectedTickets: number;
  unassignedTickets: number;
  highPriorityTickets: number;
  criticalPriorityTickets: number;
}

/** Shape AllExceptionsFilter sends for every non-2xx response. */
export interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error: string;
  path: string;
  timestamp: string;
}
