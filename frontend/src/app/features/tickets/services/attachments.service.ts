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
  TicketAttachment,
} from '../models/ticket-attachment.model';

@Injectable({
  providedIn: 'root',
})
export class AttachmentsService {
  private readonly http =
    inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/tickets`;

  findAll(
    ticketId: string,
  ): Observable<TicketAttachment[]> {
    return this.http.get<TicketAttachment[]>(
      `${this.apiUrl}/${ticketId}/attachments`,
    );
  }

  upload(
    ticketId: string,
    file: File,
  ): Observable<TicketAttachment> {
    const formData =
      new FormData();

    formData.append(
      'file',
      file,
    );

    return this.http.post<TicketAttachment>(
      `${this.apiUrl}/${ticketId}/attachments`,
      formData,
    );
  }

  download(
    ticketId: string,
    attachmentId: string,
  ): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}/${ticketId}/attachments/${attachmentId}/download`,
      {
        responseType: 'blob',
      },
    );
  }

  remove(
    ticketId: string,
    attachmentId: string,
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${ticketId}/attachments/${attachmentId}`,
    );
  }
}