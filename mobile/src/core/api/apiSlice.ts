import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import Constants from 'expo-constants';

import {
  AssignTicketRequest,
  Attachment,
  AuthResponse,
  Comment,
  CreateCommentRequest,
  DashboardStats,
  LoginRequest,
  Notification,
  PaginatedResult,
  QueryTicketsParams,
  Ticket,
  UpdateTicketRequest,
  UpdateTicketStatusRequest,
  User,
} from '../../shared/types/models';
import type { RootState } from '../../app/store';
import { credentialsSet, sessionCleared } from '../../app/store/authSlice';
import { clearPersistedSession, persistSession } from '../services/secureStorage';

// Android emulators reach the host machine on 10.0.2.2; a physical device on
// the same network uses the machine's LAN IP. Both are set via app.json,
// never hardcoded here.
export const baseUrl =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'http://localhost:3300/api/v1';

/** Requests that must never carry — or imply the loss of — a session. */
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

function isPublicAuthRequest(args: string | FetchArgs): boolean {
  const url = typeof args === 'string' ? args : args.url;
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

/**
 * A Promise is naturally single-flight — unlike an RxJS cold Observable,
 * `await`ing the same Promise object from multiple callers does not
 * re-trigger the underlying fetch. So, unlike the Angular interceptor, this
 * does not need shareReplay; a bare module-level Promise is already correct.
 */
let refreshPromise: Promise<AuthResponse> | null = null;

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(
    args,
    api,
    extraOptions,
  );

  if (result.error?.status === 401 && !isPublicAuthRequest(args)) {
    api.dispatch(sessionCleared());
    await clearPersistedSession();
  }

  return result;
};

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Ticket', 'Comment', 'Notification', 'Attachment'],
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),

    logout: builder.mutation<void, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
    }),

    getTickets: builder.query<PaginatedResult<Ticket>, QueryTicketsParams>({
      query: (params) => ({ url: '/tickets', params }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((ticket) => ({
                type: 'Ticket' as const,
                id: ticket.id,
              })),
              { type: 'Ticket' as const, id: 'LIST' },
            ]
          : [{ type: 'Ticket' as const, id: 'LIST' }],
    }),

    getTicket: builder.query<Ticket, string>({
      query: (id) => `/tickets/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Ticket', id }],
    }),

    updateTicket: builder.mutation<
    Ticket,
    { id: string; body: UpdateTicketRequest }
    >({
      query: ({ id, body }) => ({
        url: `/tickets/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Ticket', id },
        { type: 'Ticket', id: 'LIST' },
      ],
    }),

        updateTicketStatus: builder.mutation<
      Ticket,
      {
        id: string;
        body: UpdateTicketStatusRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/tickets/${id}/status`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Ticket', id },
        { type: 'Ticket', id: 'LIST' },
      ],
    }),

    assignTicket: builder.mutation<
      Ticket,
      { id: string; body: AssignTicketRequest }
    >({
      query: ({ id, body }) => ({
        url: `/tickets/${id}/assign`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Ticket', id },
        { type: 'Ticket', id: 'LIST' },
      ],
    }),

    getComments: builder.query<Comment[], string>({
      query: (ticketId) => `/tickets/${ticketId}/comments`,
      providesTags: (_result, _error, ticketId) => [
        { type: 'Comment', id: ticketId },
      ],
    }),

    addComment: builder.mutation<
      Comment,
      { ticketId: string; body: CreateCommentRequest }
    >({query: ({ ticketId, body }) => ({
        url: `/tickets/${ticketId}/comments`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [
        { type: 'Comment', id: ticketId },
      ],
    }),

    getAttachments: builder.query<Attachment[], string>({
      query: (ticketId) => `/tickets/${ticketId}/attachments`,
      providesTags: (_result, _error, ticketId) => [
        { type: 'Attachment', id: ticketId },
      ],
    }),

    uploadAttachment: builder.mutation<
      Attachment,
      { ticketId: string; file: { uri: string; name: string; type: string } }
    >({
      query: ({ ticketId, file }) => {
        const formData = new FormData();
        // React Native's FormData accepts { uri, name, type } for a file
        // part — there is no real Blob/File on-device to append instead, so
        // the DOM FormData types (which only accept Blob) don't model this.
        formData.append('file', file as unknown as Blob);

        return { url: `/tickets/${ticketId}/attachments`, method: 'POST', body: formData };
      },
      invalidatesTags: (_result, _error, { ticketId }) => [
        { type: 'Attachment', id: ticketId },
      ],
    }),

    deleteAttachment: builder.mutation<void, { id: string; ticketId: string }>({
      query: ({ id, ticketId }) => ({
        url: `/tickets/${ticketId}/attachments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { ticketId }) => [
        { type: 'Attachment', id: ticketId },
      ],
    }),

    getTechnicians: builder.query<User[], void>({
      query: () => '/users/technicians',
    }),

    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => '/dashboard/summary',
    }),

    getNotifications: builder.query<Notification[], void>({
  query: () => '/notifications',
  providesTags: ['Notification'],
}),

getUnreadNotificationCount: builder.query<number, void>({
  query: () => '/notifications/unread-count',
  transformResponse: (response: { count: number }) => response.count,
  providesTags: ['Notification'],
}),

markNotificationAsRead: builder.mutation<Notification, string>({
  query: (id) => ({
    url: `/notifications/${id}/read`,
    method: 'PATCH',
  }),
  invalidatesTags: ['Notification'],
}),

markAllNotificationsAsRead: builder.mutation<
  { message: string },
  void
>({
  query: () => ({
    url: '/notifications/read-all',
    method: 'PATCH',
  }),
  invalidatesTags: ['Notification'],
}),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetTicketsQuery,
  useGetTicketQuery,
  useUpdateTicketMutation,
  useUpdateTicketStatusMutation,
  useAssignTicketMutation,
  useGetCommentsQuery,
  useAddCommentMutation,
  useGetAttachmentsQuery,
  useUploadAttachmentMutation,
  useDeleteAttachmentMutation,
  useGetTechniciansQuery,
  useGetDashboardStatsQuery,
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
} = api;
