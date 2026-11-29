import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import {
  AuthService
} from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.restoreSession();

  if (
    auth.isAuthenticated() &&
    auth.getValidToken()
  ) {
    return true;
  }

  return router.createUrlTree(['/login']);
};