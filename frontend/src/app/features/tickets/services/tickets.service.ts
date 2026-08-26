import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  PaginatedTickets,
  Ticket,
  TicketQuery,
} from '../models/ticket.model';

import { TicketPriority } from '../models/ticket-priority.enum';
import { TicketStatus } from '../models/ticket-status.enum';

export interface AssignTicketRequest {
  technicianId: string;
}

export interface UpdateTicketRequest {
  title?: string;
  description?: string;
  priority?: TicketPriority;
  categoryId?: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: TicketPriority;
  categoryId: string;
}

@Injectable({
  providedIn: 'root',
})
export class TicketsService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/tickets`;

  create(
    request: CreateTicketRequest,
  ): Observable<Ticket> {
    return this.http.post<Ticket>(
      this.apiUrl,
      request,
    );
  }

  findAll(query: TicketQuery = {}): Observable<PaginatedTickets> {
    let params = new HttpParams();

    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });

    return this.http.get<PaginatedTickets>(
      this.apiUrl,
      { params },
    );
  }

  updateTicket(
    ticketId: string,
    request: UpdateTicketRequest,
  ): Observable<Ticket> {
    return this.http.patch<Ticket>(
      `${this.apiUrl}/${ticketId}`,
      request,
    );
  }

  findOne(id: string): Observable<Ticket> {
    return this.http.get<Ticket>(
      `${this.apiUrl}/${id}`,
    );
  }

  updateStatus(
    ticketId: string,
    status: TicketStatus,
  ): Observable<Ticket> {
    return this.http.patch<Ticket>(
      `${this.apiUrl}/${ticketId}/status`,
      { status },
    );
  }

  assignTechnician(
    ticketId: string,
    technicianId: string,
  ): Observable<Ticket> {
    const request: AssignTicketRequest = {
      technicianId,
    };

  return this.http.patch<Ticket>(
    `${this.apiUrl}/${ticketId}/assign`,
    request,
  );
}
}