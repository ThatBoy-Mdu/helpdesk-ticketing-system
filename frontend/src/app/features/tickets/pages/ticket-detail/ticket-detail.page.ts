import {
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  ActivatedRoute,
  RouterLink,
} from '@angular/router';
import { FormsModule } from '@angular/forms';

import { Ticket } from '../../models/ticket.model';
import {
  TicketsService,
  UpdateTicketRequest,
} from '../../services/tickets.service';

import { AuthService } from '../../../auth/services/auth.service';
import { UserRole } from '../../../../core/models/user-role.enum';

import { User } from '../../../../core/models/user.model';
import { UsersService } from '../../../../core/services/users.service';

import { Category } from '../../../../core/models/category.model';
import { CategoriesService } from '../../../../core/services/categories.service';

import { TicketPriority } from '../../models/ticket-priority.enum';
import { TicketStatus } from '../../models/ticket-status.enum';

import { AttachmentsService } from '../../services/attachments.service';
import { TicketAttachment } from '../../models/ticket-attachment.model';

import {
  CommentsService,
} from '../../services/comments.service';

import {
  TicketComment,
} from '../../models/ticket-comment.model';

@Component({
  selector: 'app-ticket-detail-page',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    FormsModule,
  ],
  templateUrl: './ticket-detail.page.html',
  styleUrl: './ticket-detail.page.scss',
})
export class TicketDetailPage implements OnInit {
  private readonly route =
    inject(ActivatedRoute);

  private readonly ticketsService =
    inject(TicketsService);

  private readonly authService =
    inject(AuthService);

  private readonly usersService =
    inject(UsersService);

  private readonly categoriesService =
    inject(CategoriesService);

  private readonly attachmentsService =
    inject(AttachmentsService);

  readonly ticket =
    signal<Ticket | null>(null);

  readonly isLoading =
    signal(true);

  readonly errorMessage =
    signal<string | null>(null);

  readonly currentUser =
    this.authService.currentUser;

  readonly UserRole =
    UserRole;

  readonly technicians =
    signal<User[]>([]);

  private readonly commentsService =
  inject(CommentsService);

  selectedTechnicianId = '';

  readonly isAssigning =
    signal(false);

  readonly assignmentError =
    signal<string | null>(null);

  readonly categories =
    signal<Category[]>([]);

  readonly isEditing =
    signal(false);

  readonly isSaving =
    signal(false);

  readonly editError =
    signal<string | null>(null);

  readonly isUpdatingStatus =
    signal(false);

  readonly statusUpdateError =
    signal<string | null>(null);

  selectedStatus:
    TicketStatus | null = null;

  readonly TicketStatus =
    TicketStatus;

  readonly comments =
  signal<TicketComment[]>([]);

  readonly isLoadingComments =
  signal(false);

  readonly commentError =
  signal<string | null>(null);

  commentText = '';

  readonly isSubmittingComment =
  signal(false);

  editTitle = '';
  editDescription = '';

  editPriority:
    TicketPriority | null = null;

  editCategoryId = '';

  readonly TicketPriority =
    TicketPriority;

  readonly attachments =
    signal<TicketAttachment[]>([]);

  readonly isLoadingAttachments =
    signal(false);

  readonly isUploadingAttachment =
    signal(false);

  readonly attachmentError =
    signal<string | null>(null);

  readonly selectedFile =
    signal<File | null>(null);

  readonly MAX_ATTACHMENT_SIZE =
    10 * 1024 * 1024;

  readonly allowedAttachmentTypes = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
  ];

  isAdmin(): boolean {
    return this.currentUser()?.role === UserRole.ADMIN;
  }

  isTechnician(): boolean {
    return (
      this.currentUser()?.role ===
      UserRole.TECHNICIAN
    );
  }

  isEmployee(): boolean {
    return (
      this.currentUser()?.role ===
      UserRole.EMPLOYEE
    );
  }

  ngOnInit(): void {
    const ticketId =
      this.route.snapshot.paramMap.get('id');

    if (!ticketId) {
      this.errorMessage.set(
        'Ticket ID is missing.',
      );

      this.isLoading.set(false);

      return;
    }

    this.loadTicket(ticketId);

    if (this.isAdmin()) {
      this.loadTechnicians();
    }

    if (
      this.isAdmin() ||
      this.isEmployee()
    ) {
      this.loadCategories();
    }

    this.loadAttachments(ticketId);
  }

  private loadTicket(
    id: string,
  ): void {
    this.ticketsService
      .findOne(id)
      .subscribe({
        next: (ticket: Ticket) => {
          this.ticket.set(ticket);
          this.loadComments(ticket.id);
          this.isLoading.set(false);
        },

        error: () => {
          this.errorMessage.set(
            'Failed to load the ticket.',
          );

          this.isLoading.set(false);
        },
      });
  }

  private loadTechnicians(): void {
    this.usersService
      .findTechnicians()
      .subscribe({
        next: (
          technicians: User[],
        ) => {
          this.technicians.set(
            technicians,
          );
        },

        error: () => {
          this.assignmentError.set(
            'Failed to load technicians.',
          );
        },
      });
  }

  private loadCategories(): void {
    this.categoriesService
      .findActive()
      .subscribe({
        next: (
          categories: Category[],
        ) => {
          this.categories.set(
            categories,
          );
        },

        error: () => {
          this.editError.set(
            'Failed to load categories.',
          );
        },
      });
  }

  private loadAttachments(
    ticketId: string,
  ): void {
    this.isLoadingAttachments.set(
      true,
    );

    this.attachmentError.set(null);

    this.attachmentsService
      .findAll(ticketId)
      .subscribe({
        next: (
          attachments: TicketAttachment[],
        ) => {
          this.attachments.set(
            attachments,
          );

          this.isLoadingAttachments.set(
            false,
          );
        },

        error: (error) => {
          if (
            error?.status === 403
          ) {
            this.attachments.set([]);
            this.attachmentError.set(
              'You do not have permission to access attachments for this ticket.',
            );
          } else {
            this.attachmentError.set(
              'Failed to load attachments.',
            );
          }

          this.isLoadingAttachments.set(
            false,
          );
        },
      });
    }

    private loadComments(
      ticketId: string,
    ): void {
      this.isLoadingComments.set(true);
      this.commentError.set(null);
      
      this.commentsService
      .findAll(ticketId)
      .subscribe({
        next: (
          comments: TicketComment[],
        ) => {
          this.comments.set(comments);
          this.isLoadingComments.set(false);
        },
        
        error: () => {
          this.commentError.set(
            'Failed to load comments.',
          );
          
          this.isLoadingComments.set(false);
        },
      });
    }

  startEditing(): void {
    const ticket =
      this.ticket();

    if (!ticket) {
      return;
    }

    this.editTitle =
      ticket.title;

    this.editDescription =
      ticket.description;

    this.editPriority =
      ticket.priority;

    this.editCategoryId =
      ticket.categoryId;

    this.editError.set(null);

    this.isEditing.set(true);
  }

  cancelEditing(): void {
    this.isEditing.set(false);
    this.editError.set(null);
  }

  saveTicket(): void {
    const ticket =
      this.ticket();

    if (
      !ticket ||
      !this.editPriority ||
      !this.editCategoryId
    ) {
      return;
    }

    const request:
      UpdateTicketRequest = {
      title:
        this.editTitle.trim(),

      description:
        this.editDescription.trim(),

      priority:
        this.editPriority,

      categoryId:
        this.editCategoryId,
    };

    this.isSaving.set(true);
    this.editError.set(null);

    this.ticketsService
      .updateTicket(
        ticket.id,
        request,
      )
      .subscribe({
        next: () => {
          this.isEditing.set(false);
          this.isSaving.set(false);

          this.loadTicket(
            ticket.id,
          );
        },

        error: (error) => {
          this.editError.set(
            error?.error?.message ??
              'Failed to update ticket.',
          );

          this.isSaving.set(false);
        },
      });
  }

  updateTicketStatus(): void {
    const ticket =
      this.ticket();

    if (
      !ticket ||
      !this.selectedStatus
    ) {
      return;
    }

    this.isUpdatingStatus.set(
      true,
    );

    this.statusUpdateError.set(
      null,
    );

    this.ticketsService
      .updateStatus(
        ticket.id,
        this.selectedStatus,
      )
      .subscribe({
        next: () => {
          this.isUpdatingStatus.set(
            false,
          );

          this.selectedStatus =
            null;

          this.loadTicket(
            ticket.id,
          );
        },

        error: (error) => {
          this.statusUpdateError.set(
            error?.error?.message ??
              'Failed to update ticket status.',
          );

          this.isUpdatingStatus.set(
            false,
          );
        },
      });
  }

  startStatusUpdate(): void {
    const ticket =
      this.ticket();

    if (!ticket) {
      return;
    }

    this.selectedStatus =
      ticket.status;

    this.statusUpdateError.set(
      null,
    );
  }

  assignTechnician(): void {
    const ticket =
      this.ticket();

    if (
      !ticket ||
      !this.selectedTechnicianId
    ) {
      return;
    }

    this.isAssigning.set(true);

    this.assignmentError.set(null);

    this.ticketsService
      .assignTechnician(
        ticket.id,
        this.selectedTechnicianId,
      )
      .subscribe({
        next: () => {
          this.selectedTechnicianId =
            '';

          this.isAssigning.set(
            false,
          );

          this.loadTicket(
            ticket.id,
          );

          this.loadAttachments(
            ticket.id,
          );
        },

        error: (error) => {
          this.assignmentError.set(
            error?.error?.message ??
              'Failed to assign technician.',
          );

          this.isAssigning.set(
            false,
          );
        },
      });
  }

  onFileSelected(
    event: Event,
  ): void {
    const input =
      event.target as HTMLInputElement;

    const file =
      input.files?.[0];

    if (!file) {
      this.selectedFile.set(null);
      return;
    }

    this.attachmentError.set(null);

    if (
      file.size >
      this.MAX_ATTACHMENT_SIZE
    ) {
      this.attachmentError.set(
        'File size cannot exceed 10 MB.',
      );

      input.value = '';

      this.selectedFile.set(null);

      return;
    }

    if (
      !this.allowedAttachmentTypes.includes(
        file.type,
      )
    ) {
      this.attachmentError.set(
        'File type is not supported.',
      );

      input.value = '';

      this.selectedFile.set(null);

      return;
    }

    this.selectedFile.set(file);
  }

  uploadAttachment(): void {
    const ticket =
      this.ticket();

    const file =
      this.selectedFile();

    if (
      !ticket ||
      !file
    ) {
      return;
    }

    this.isUploadingAttachment.set(
      true,
    );

    this.attachmentError.set(
      null,
    );

    this.attachmentsService
      .upload(
        ticket.id,
        file,
      )
      .subscribe({
        next: (
          attachment: TicketAttachment,
        ) => {
          this.attachments.update(
            (attachments) => [
              ...attachments,
              attachment,
            ],
          );

          this.selectedFile.set(
            null,
          );

          this.isUploadingAttachment.set(
            false,
          );

          const fileInput =
            document.getElementById(
              'attachment-file',
            ) as HTMLInputElement | null;

          if (fileInput) {
            fileInput.value = '';
          }
        },

        error: (error) => {
          this.attachmentError.set(
            error?.error?.message ??
              'Failed to upload attachment.',
          );

          this.isUploadingAttachment.set(
            false,
          );
        },
      });
  }

  downloadAttachment(
  attachment: TicketAttachment,
): void {
  const ticket =
    this.ticket();

  if (!ticket) {
    return;
  }

  this.attachmentError.set(null);

  this.attachmentsService
    .download(
      ticket.id,
      attachment.id,
    )
    .subscribe({
      next: (blob: Blob) => {
        const url =
          window.URL.createObjectURL(
            blob,
          );

        const link =
          document.createElement('a');

        link.href = url;
        link.download =
          attachment.originalName;

        document.body.appendChild(
          link,
        );

        link.click();

        document.body.removeChild(
          link,
        );

        window.URL.revokeObjectURL(
          url,
        );
      },

      error: (error) => {
        this.attachmentError.set(
          error?.error?.message ??
            'Failed to download attachment.',
        );
      },
    });
  }

  addComment(): void {
    const ticket = this.ticket();

    const comment =
    this.commentText.trim();
    
    if (!ticket || !comment) {
      return;
    }
    
    this.isSubmittingComment.set(true);
    this.commentError.set(null);

    this.commentsService
    .create(
      ticket.id,
      {
        comment,
      },
    )
    .subscribe({
      next: () => {
        this.commentText = '';
        this.isSubmittingComment.set(false);

        this.loadComments(ticket.id);
      },

      error: (error) => {
        this.commentError.set(
          error?.error?.message ??
            'Failed to add comment.',
        );

        this.isSubmittingComment.set(false);
      },
    });
}


  deleteAttachment(
    attachment: TicketAttachment,
  ): void {
    const ticket =
      this.ticket();

    if (!ticket) {
      return;
    }

    const confirmed =
      window.confirm(
        `Delete "${attachment.originalName}"?`,
      );

    if (!confirmed) {
      return;
    }

    this.attachmentError.set(null);

    this.attachmentsService
      .remove(
        ticket.id,
        attachment.id,
      )
      .subscribe({
        next: () => {
          this.attachments.update(
            (attachments) =>
              attachments.filter(
                (item) =>
                  item.id !==
                  attachment.id,
              ),
          );
        },

        error: (error) => {
          this.attachmentError.set(
            error?.error?.message ??
              'Failed to delete attachment.',
          );
        },
      });
  }

  formatFileSize(
    size: number,
  ): string {
    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(
        size / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      size /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  }
}