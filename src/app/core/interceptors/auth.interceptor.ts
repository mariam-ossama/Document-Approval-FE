
import { inject } from '@angular/core';

import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import {
  catchError,
  throwError
} from 'rxjs';

import {
  AuthService
} from '../services/auth.service';

import {
  environment
} from '../../../environmemts/environment';

export const authInterceptor: HttpInterceptorFn = (
  request,
  next
) => {

  const apiUrl =
    environment.apiBaseUrl.replace(/\/$/, '');

  const isApiRequest =
    request.url === apiUrl ||
    request.url.startsWith(`${apiUrl}/`);

  // Never attach the JWT to external requests.

  if (!isApiRequest) {
    return next(request);
  }

  const isLoginRequest =
    request.url === `${apiUrl}/auth/login`;

  // Login does not require authentication.

  if (isLoginRequest) {
    return next(request);
  }

  const auth = inject(AuthService);

  const token = auth.getValidToken();

  const authenticatedRequest = token
    ? request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : request;

  return next(authenticatedRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      if (
        error.status === 401 &&
        token &&
        auth.accessToken() === token
      ) {
        auth.logout();
      }

      return throwError(() => error);
    })
  );
};
