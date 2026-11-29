import { Component, computed, inject, signal } from '@angular/core';
import { DocumentStatus, TechnicalDocument } from '../../../../core/models/document.model';
import { NotificationService } from '../../../../core/services/notification.service';
import { DocumentStore } from '../../../../core/stores/document.store';
import { AuthService } from '../../../../core/services/auth.service';
import { Icon } from '../../../../shared/components/icon/icon';
import { KpiCard } from '../../../../shared/components/kpi-card/kpi-card';
import { RevisionAlert } from '../../components/revision-alert/revision-alert';
import { DocumentTable } from '../../components/document-table/document-table';
import { FeedbackDrawer } from '../../components/feedback-drawer/feedback-drawer';
import { SubmissionModal } from '../../components/submission-modal/submission-modal';
import { FormsModule } from '@angular/forms';

import {DocumentFileService} from '../../../../core/services/document-file.service';

import {getApiErrorMessage} from '../../../../core/utils/api-error.utils';
import { Department } from '../../../../core/models/user.model';
import { RouterLink } from '@angular/router';

type StatusFilter = 'All' | DocumentStatus;

@Component({
  imports: [Icon, KpiCard, RevisionAlert, DocumentTable, FeedbackDrawer, SubmissionModal,FormsModule, RouterLink],
  selector: 'app-documents-dashboard',
  styleUrl: './documents-dashboard.css',
  templateUrl: './documents-dashboard.html',
})
export class DocumentsDashboard {
  readonly auth = inject(AuthService);
  readonly store = inject(DocumentStore);
  private readonly files = inject(DocumentFileService);

  private readonly notifications = inject(NotificationService);

  readonly search = signal('');
  readonly statusFilter = signal<StatusFilter>('All');

  readonly statistics = this.store.statistics;

  readonly filters: StatusFilter[] = [
    'All',
    'Pending Approval',
    'Approved',
    'Rejected'
  ];

  readonly drawerDocumentId = signal<string | null>(null);

  readonly drawerDocument = computed(() =>
    this.store.myDocuments().find(
      document => document.id === this.drawerDocumentId()
    ) ?? null
  );

  readonly modalOpen = signal(false);

  readonly revisionDocument =
    signal<TechnicalDocument | null>(null);


  readonly revisionRequired = computed(() =>
  this.store.myDocuments().find(
    document => document.status === 'Rejected'
  ) ?? null
);


readonly departmentFilter =
  signal<Department | 'All'>('All');
  readonly filteredDocuments = computed(() => {
  const search = this.search().trim().toLowerCase();
  const status = this.statusFilter();
  const department = this.departmentFilter();

  return this.store.myDocuments().filter(document => {
    const matchesSearch =
      !search ||
      document.title.toLowerCase().includes(search);

    const matchesStatus =
      status === 'All' ||
      document.status === status;

    const matchesDepartment =
      department === 'All' ||
      document.department === department;

    return (
      matchesSearch &&
      matchesStatus &&
      matchesDepartment
    );
  });
});

  percentage(value: number): number {
    const total = this.statistics().total;

    return total ? (value / total) * 100 : 0;
  }

  openSubmission(): void {
    this.revisionDocument.set(null);
    this.modalOpen.set(true);
  }

  openRevision(document: TechnicalDocument): void {
    this.drawerDocumentId.set(null);
    this.revisionDocument.set(document);
    this.modalOpen.set(true);
  }

  closeSubmission(): void {
    this.modalOpen.set(false);
    this.revisionDocument.set(null);
  }

  openDetails(document: TechnicalDocument): void {
    this.drawerDocumentId.set(document.id);
  }

  closeDetails(): void {
    this.drawerDocumentId.set(null);
  }

 async download(
  document: TechnicalDocument
): Promise<void> {
  try {
    await this.files.download(document);
  } catch (error) {
    this.notifications.error(
      getApiErrorMessage(error)
    );
  }
}
async refresh(): Promise<void> {
  await this.store.load();
}

}
