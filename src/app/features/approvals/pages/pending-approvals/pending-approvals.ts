
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  RouterLink
} from '@angular/router';

import {
  Department,
  DEPARTMENTS
} from '../../../../core/models/user.model';

import {
  AuthService
} from '../../../../core/services/auth.service';

import {
  DocumentStore
} from '../../../../core/stores/document.store';

import {
  NotificationService
} from '../../../../core/services/notification.service';

import {
  getApiErrorMessage
} from '../../../../core/utils/api-error.utils';

import {
  Icon
} from '../../../../shared/components/icon/icon';

import {
  KpiCard
} from '../../../../shared/components/kpi-card/kpi-card';

import {
  ApprovalQueue
} from '../../components/approval-queue/approval-queue';

import {
  DocumentViewer
} from '../../components/document-viewer/document-viewer';

import {
  ReviewActions,
  ReviewAction
} from '../../components/review-actions/review-actions';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pending-approvals',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    Icon,
    KpiCard,
    ApprovalQueue,
    DocumentViewer,
    ReviewActions
],
  templateUrl: './pending-approvals.html'
})
export class PendingApprovals {

  readonly store = inject(DocumentStore);
  readonly auth = inject(AuthService);

  private readonly notification =
    inject(NotificationService);

  readonly statistics = this.store.statistics;

  readonly search = signal('');

  readonly departments = DEPARTMENTS;

  readonly department =
    signal<Department | 'All'>('All');

  readonly selectedId =
    signal<string | null>(null);

  readonly busy = signal(false);

  readonly pendingDocuments =
    this.store.pendingDocuments;

  readonly filteredDocuments = computed(() => {

    const search =
      this.search().trim().toLowerCase();

    const department = this.department();

    return this.pendingDocuments().filter(document => {

      const matchesSearch =
        !search ||
        document.title.toLowerCase().includes(search) ||
        document.authorName.toLowerCase().includes(search);

      const matchesDepartment =
        department === 'All' ||
        document.department === department;

      return matchesSearch && matchesDepartment;
    });
  });

  readonly selectedDocument = computed(() => {

    const documents = this.filteredDocuments();

    return documents.find(
      document => document.id === this.selectedId()
    ) ?? documents[0] ?? null;
  });

  selectDocument(id: string): void {

    if (!this.busy()) {
      this.selectedId.set(id);
    }
  }

  setDepartment(
    department: Department | 'All'
  ): void {

    this.department.set(department);
    this.selectedId.set(null);
  }

  async refresh(): Promise<void> {
    await this.store.load();
  }

  async review(
    action: ReviewAction
  ): Promise<void> {

    const document = this.selectedDocument();

    if (
      !document ||
      this.busy() ||
      !this.auth.isManager()
    ) {
      return;
    }

    this.busy.set(true);

    try {

      await this.store.review(
        document.id,
        action.decision,
        action.remarks
      );

      this.notification.success(
        action.decision === 'Approved'
          ? 'Document approved successfully.'
          : 'Document rejected successfully.'
      );

      this.selectedId.set(null);

    } catch (error) {

      this.notification.error(
        getApiErrorMessage(error)
      );

      await this.store.load();

    } finally {
      this.busy.set(false);
    }
  }
}
