import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { authGuard } from './core/guards/auth.guard';
import { managerGuard } from './core/guards/manager.guard';

const engineerGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.currentUser()?.role === 'Engineer'
    ? true
    : router.createUrlTree(['/pending-approvals']);
};

const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([
    auth.isManager()
      ? '/pending-approvals'
      : '/documents-dashboard'
  ]);
};


export const routes: Routes = [
    {
    path: 'login',
    canActivate: [guestGuard],

    loadComponent: () =>
      import('./features/login/login')
        .then(module => module.Login)
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],

    loadComponent: () =>
      import('./core/layouts/main-layout/main-layout')
        .then(module => module.MainLayout),

    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'documents-dashboard'
      },

      {
        path: 'documents-dashboard',
        title: 'GeoEnergy | Documents Dashboard',

        loadComponent: () =>
          import(
            './features/documents/pages/documents-dashboard/documents-dashboard'
          ).then(module => module.DocumentsDashboard)
      },

      {
        path: 'submit-document',
        title: 'GeoEnergy | Submit Document',
        canActivate: [engineerGuard],

        loadComponent: () =>
          import(
            './features/documents/pages/submit-document/submit-document'
          ).then(module => module.SubmitDocument)
      },

      {
        path: 'pending-approvals',
        title: 'GeoEnergy | Pending Approvals',
        canActivate: [managerGuard],

        loadComponent: () =>
          import(
            './features/approvals/pages/pending-approvals/pending-approvals'
          ).then(module => module.PendingApprovals)
      },

      {
        path: 'audit-and-history',
        title: 'GeoEnergy | Audit & History',

        loadComponent: () =>
          import(
            './features/audit/audit-history/audit-history'
          ).then(module => module.AuditHistory)
      }
    ]
  },

  {
    path: '**',
    redirectTo: 'login'
  }
];
