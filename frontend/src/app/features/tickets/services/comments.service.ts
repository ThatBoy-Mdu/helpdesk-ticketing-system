import {
  inject,
  Injectable,
} from '@angular/core';

import {
  HttpClient,
} from '@angular/common/http';

import {
  Observable,
} from 'rxjs';

import {
  environment,
} from '../../../../environments/environment';

import {
  TicketComment,
} from '../models/ticket-comment.model';

export interface CreateCommentRequest {
  comment: string;
}

@Injectable({
  providedIn: 'root',
})
export class CommentsService {
  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/tickets`;

  findAll(
    ticketId: string,
  ): Observable<TicketComment[]> {
    return this.http.get<TicketComment[]>(
      `${this.apiUrl}/${ticketId}/comments`,
    );
  }

  create(
    ticketId: string,
    request: CreateCommentRequest,
  ): Observable<TicketComment> {
    return this.http.post<TicketComment>(
      `${this.apiUrl}/${ticketId}/comments`,
      request,
    );
  }
}