export interface TicketAttachmentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface TicketAttachment {
  id: string;
  ticketId: string;
  uploadedById: string;
  uploadedBy?: TicketAttachmentUser;
  originalName: string;
  storedName: string;
  filePath: string;
  mimeType: string;
  size: number;
  createdAt: string;
}