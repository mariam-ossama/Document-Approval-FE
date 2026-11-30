import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { managerGuard } from './core/guards/manager.guard';
import { guestGuard } from './core/guards/guest.guard';
import { engineerGuard } from './core/guards/engineer.guard';
import { homeGuard } from './core/guards/home.guard';
import { MainLayout } from './core/layouts/main-layout/main-layout';
import { DocumentsDashboard } from './features/documents/pages/documents-dashboard/documents-dashboard';
import { SubmitDocument } from './features/documents/pages/submit-document/submit-document';
import { PendingApprovals } from './features/approvals/pages/pending-approvals/pending-approvals';
import { AuditHistory } from './features/audit/audit-history/audit-history';

@Component({
  standalone: true,
  template: ''
})
export class HomeRedirect {}

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomeRedirect,
    canActivate: [homeGuard]
  },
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
        path: 'documents-dashboard',

        loadComponent: () =>
          import(
            './features/documents/pages/documents-dashboard/documents-dashboard'
          ).then(module => module.DocumentsDashboard)
      },
      {
        path: 'submit-document',

        canActivate: [engineerGuard],

        loadComponent: () =>
          import(
            './features/documents/pages/submit-document/submit-document'
          ).then(module => module.SubmitDocument)
      },
      {
        path: 'pending-approvals',

        canActivate: [managerGuard],

        loadComponent: () =>
          import(
            './features/approvals/pages/pending-approvals/pending-approvals'
          ).then(module => module.PendingApprovals)
      },
      {
        path: 'audit-and-history',

        loadComponent: () =>
          import(
            './features/audit/audit-history/audit-history'
          ).then(module => module.AuditHistory)
      }

    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
