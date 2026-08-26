import { FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { SerializedError } from '@reduxjs/toolkit';

import { ApiErrorBody } from '../../shared/types/models';

/** Normalizes RTK Query's error union into the single string every screen renders. */
export function getErrorMessage(
  error: FetchBaseQueryError | SerializedError | undefined,
): string {
  if (!error) {
    return 'Something went wrong. Please try again.';
  }

  if ('status' in error) {
    if (error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR') {
      return 'Cannot reach the HelpDesk API. Check your connection.';
    }

    const body = error.data as Partial<ApiErrorBody> | undefined;

    if (Array.isArray(body?.message)) {
      return body.message.join(', ');
    }

    if (typeof body?.message === 'string') {
      return body.message;
    }

    return `Request failed (${String(error.status)}).`;
  }

  return error.message ?? 'Something went wrong. Please try again.';
}
