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
    component: MainLayout,
    canActivate: [authGuard],
    canActivateChild: [authGuard],

    children: [

      {
        path: 'documents-dashboard',
        component: DocumentsDashboard
      },

      {
        path: 'submit-document',
        component: SubmitDocument,
        canActivate: [engineerGuard]
      },

      {
        path: 'pending-approvals',
        component: PendingApprovals,
        canActivate: [managerGuard]
      },

      {
        path: 'audit-and-history',
        component: AuditHistory
      }
    ]
  },

  {
    path: '**',
    redirectTo: ''
  }
];
