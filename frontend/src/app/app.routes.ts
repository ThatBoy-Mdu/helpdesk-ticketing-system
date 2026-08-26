import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import(
        './features/auth/pages/login/login.page'
      ).then(
        (module) => module.LoginPage,
      ),
  },

  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import(
        './core/layouts/shell/shell.component'
      ).then(
        (module) => module.ShellComponent,
      ),

    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import(
            './features/dashboard/pages/dashboard.page'
          ).then(
            (module) => module.DashboardPage,
          ),
      },

      {
        path: 'tickets',
        loadComponent: () =>
          import(
            './features/tickets/pages/tickets/tickets.page'
          ).then(
            (module) => module.TicketsPage,
          ),
      },

      {
        path: 'tickets/create',
        loadComponent: () =>
          import(
            './features/tickets/pages/create-ticket/create-ticket.page'
          ).then(
            (module) => module.CreateTicketPage,
          ),
      },

      {
        path: 'tickets/:id',
        loadComponent: () =>
          import(
            './features/tickets/pages/ticket-detail/ticket-detail.page'
          ).then(
            (module) => module.TicketDetailPage,
          ),
      },

      {
        path: 'technicians',
        loadComponent: () =>
          import(
            './features/users/pages/technicians/technicians.page'
          ).then(
            (module) => module.TechniciansPage,
          ),
      },

      {
        path: 'notifications',
        loadComponent: () =>
          import(
            './features/notifications/pages/notifications/notifications'
          ).then(
            (module) => module.Notifications,
          ),
      },
    ],
  },

  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },

  {
    path: '**',
    redirectTo: 'dashboard',
  },
];