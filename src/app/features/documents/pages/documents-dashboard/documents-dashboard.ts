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

type StatusFilter = 'All' | DocumentStatus;

@Component({
  imports: [Icon, KpiCard, RevisionAlert, DocumentTable, FeedbackDrawer, SubmissionModal,FormsModule],
  selector: 'app-documents-dashboard',
  styleUrl: './documents-dashboard.css',
  templateUrl: './documents-dashboard.html',
})
export class DocumentsDashboard {
  readonly auth = inject(AuthService);
  readonly store = inject(DocumentStore);

  private readonly notifications = inject(NotificationService);

  readonly search = signal('');
  readonly statusFilter = signal<StatusFilter>('All');

  readonly filters: StatusFilter[] = [
    'All',
    'Pending Review',
    'Approved',
    'Needs Revision'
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

  readonly statistics = this.store.statistics;

  readonly revisionRequired = computed(() =>
    this.store.myDocuments().find(
      document => document.status === 'Needs Revision'
    ) ?? null
  );

  readonly filteredDocuments = computed(() => {
    const search = this.search().trim().toLowerCase();
    const status = this.statusFilter();

    return this.store.myDocuments().filter(document => {
      const matchesStatus =
        status === 'All' || document.status === status;

      const searchableText = [
        document.title,
        document.id,
        document.wellId,
        document.department,
        document.authorName,
        document.fileName
      ].join(' ').toLowerCase();

      return matchesStatus &&
        searchableText.includes(search);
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

  download(document: TechnicalDocument): void {
    if (!document.fileUrl) {
      this.notifications.show(
        'This seeded document does not have an attached file.'
      );

      return;
    }

    const anchor = window.document.createElement('a');

    anchor.href = document.fileUrl;
    anchor.download = document.fileName;

    anchor.click();
  }

  clearFilters(): void {
    this.search.set('');
    this.statusFilter.set('All');
  }

}
