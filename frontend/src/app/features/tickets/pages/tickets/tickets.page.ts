import {
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  NavigationEnd,
  Router,
  RouterLink,
} from '@angular/router';
import { filter } from 'rxjs';

import {
  PaginatedTickets,
  Ticket,
  TicketQuery,
} from '../../models/ticket.model';
import { TicketPriority } from '../../models/ticket-priority.enum';
import { TicketStatus } from '../../models/ticket-status.enum';
import { TicketsService } from '../../services/tickets.service';

@Component({
  selector: 'app-tickets-page',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule],
  templateUrl: './tickets.page.html',
  styleUrl: './tickets.page.scss',
})
export class TicketsPage implements OnInit {
  private readonly ticketsService = inject(TicketsService);

  private readonly router = inject(Router);

  readonly tickets = signal<Ticket[]>([]);
  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly currentPage = signal(1);
  readonly totalPages = signal(1);
  readonly totalTickets = signal(0);

  search = '';
  selectedStatus: TicketStatus | '' = '';
  selectedPriority: TicketPriority | '' = '';
  selectedCategory = '';

  readonly TicketStatus = TicketStatus;
  readonly TicketPriority = TicketPriority;

  readonly statuses = Object.values(TicketStatus);
  readonly priorities = Object.values(TicketPriority);

  ngOnInit(): void {
    this.loadTickets();
    
    this.router.events
    .pipe(
      filter(
        (event) =>
          event instanceof NavigationEnd &&
          event.urlAfterRedirects === '/tickets',
        ),
      )
      .subscribe(() => {
        this.loadTickets();
      });
    }
    
    loadTickets(): void {
      this.isLoading.set(true);
      this.errorMessage.set(null);

    const query: TicketQuery = {
      search: this.search.trim() || undefined,
      status: this.selectedStatus || undefined,
      priority: this.selectedPriority || undefined,
      category: this.selectedCategory.trim() || undefined,
      page: this.currentPage(),
      limit: 10,
    };

    this.ticketsService.findAll(query).subscribe({
      next: (response: PaginatedTickets) => {
        this.tickets.set(response.data);
        this.currentPage.set(response.meta.page);
        this.totalPages.set(response.meta.totalPages);
        this.totalTickets.set(response.meta.total);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set(
          'Failed to load tickets.',
        );
        this.isLoading.set(false);
      },
    });
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.loadTickets();
  }

  clearFilters(): void {
    this.search = '';
    this.selectedStatus = '';
    this.selectedPriority = '';
    this.selectedCategory = '';

    this.currentPage.set(1);
    this.loadTickets();
  }

  nextPage(): void {
    if (this.currentPage() >= this.totalPages()) {
      return;
    }

    this.currentPage.update((page) => page + 1);
    this.loadTickets();
  }

  previousPage(): void {
    if (this.currentPage() <= 1) {
      return;
    }

    this.currentPage.update((page) => page - 1);
    this.loadTickets();
  }
}