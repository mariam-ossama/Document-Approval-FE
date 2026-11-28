import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models/api-error.model';

export function getApiErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred.'
): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'Unable to connect to the API. Please check your connection.';
    }

    const problem = error.error as ApiError | null;

    if (problem?.errors) {
      const messages = Object.values(problem.errors).flat();

      if (messages.length > 0) {
        return messages.join(' ');
      }
    }

    if (problem?.detail) {
      return problem.detail;
    }

    switch (error.status) {
      case 400:
        return 'The submitted information is invalid.';
      case 401:
        return 'Invalid credentials or expired session.';
      case 403:
        return 'You do not have permission to perform this action.';
      case 404:
        return 'The requested resource was not found.';
      case 409:
        return 'The document has changed. Refresh and try again.';
      case 413:
        return 'The selected file is too large.';
      case 500:
        return 'An unexpected server error occurred.';
    }

    return problem?.title || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}