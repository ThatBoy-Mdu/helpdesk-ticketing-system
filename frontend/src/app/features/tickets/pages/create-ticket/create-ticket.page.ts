import {
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Ticket } from '../../models/ticket.model';
import { TicketPriority } from '../../models/ticket-priority.enum';
import {
  CreateTicketRequest,
  TicketsService,
} from '../../services/tickets.service';

import { Category } from '../../../../core/models/category.model';
import { CategoriesService } from '../../../../core/services/categories.service';

@Component({
  selector: 'app-create-ticket-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
  ],
  templateUrl: './create-ticket.page.html',
  styleUrl: './create-ticket.page.scss',
})
export class CreateTicketPage implements OnInit {
  private readonly ticketsService =
    inject(TicketsService);

  private readonly categoriesService =
    inject(CategoriesService);

  private readonly router =
    inject(Router);

  title = '';
  description = '';
  selectedPriority: TicketPriority =
    TicketPriority.MEDIUM;
  selectedCategoryId = '';

  readonly categories =
    signal<Category[]>([]);

  readonly isLoadingCategories =
    signal(false);

  readonly isCreating =
    signal(false);

  readonly errorMessage =
    signal<string | null>(null);

  readonly TicketPriority =
    TicketPriority;

  readonly priorities =
    Object.values(TicketPriority);

  ngOnInit(): void {
    this.loadCategories();
  }

  private loadCategories(): void {
    this.isLoadingCategories.set(true);
    this.errorMessage.set(null);

    this.categoriesService
      .findActive()
      .subscribe({
        next: (categories) => {
          this.categories.set(categories);
          this.isLoadingCategories.set(false);

          if (
            categories.length > 0 &&
            !this.selectedCategoryId
          ) {
            this.selectedCategoryId =
              categories[0].id;
          }
        },
        error: () => {
          this.errorMessage.set(
            'Failed to load categories.',
          );

          this.isLoadingCategories.set(false);
        },
      });
  }

  createTicket(): void {
    if (
      !this.title.trim() ||
      !this.description.trim() ||
      !this.selectedCategoryId
    ) {
      this.errorMessage.set(
        'Please complete all required fields.',
      );

      return;
    }

    const request: CreateTicketRequest = {
      title: this.title.trim(),
      description: this.description.trim(),
      priority: this.selectedPriority,
      categoryId: this.selectedCategoryId,
    };

    this.isCreating.set(true);
    this.errorMessage.set(null);

    this.ticketsService
      .create(request)
      .subscribe({
        next: (ticket: Ticket) => {
          this.isCreating.set(false);

          void this.router.navigate([
            '/tickets',
            ticket.id,
          ]);
        },
        error: (error) => {
          this.errorMessage.set(
            error?.error?.message ??
              'Failed to create ticket.',
          );

          this.isCreating.set(false);
        },
      });
  }
}