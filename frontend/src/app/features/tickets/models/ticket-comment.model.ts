export interface TicketCommentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  userId: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  user?: TicketCommentUser;
}