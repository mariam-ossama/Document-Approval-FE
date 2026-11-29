import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import {
  AuthService
} from '../services/auth.service';

export const homeGuard: CanActivateFn = async () => {

  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.restoreSession();

  if (
    !auth.isAuthenticated() ||
    !auth.getValidToken()
  ) {
    return router.createUrlTree(['/login']);
  }

  return router.createUrlTree([
    auth.homeRoute()
  ]);
};