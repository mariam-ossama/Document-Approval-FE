import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReviewAction, ReviewActions } from '../../components/review-actions/review-actions';
import { NotificationService } from '../../../../core/services/notification.service';
import { DocumentStore } from '../../../../core/stores/document.store';
import { Department } from '../../../../core/models/user.model';
import { Icon } from '../../../../shared/components/icon/icon';
import { Timeline } from '../../../../shared/components/timeline/timeline';
import { DocumentViewer } from '../../components/document-viewer/document-viewer';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { KpiCard } from '../../../../shared/components/kpi-card/kpi-card';
import {ApprovalQueue} from '../../components/approval-queue/approval-queue';
import { getApiErrorMessage } from '../../../../core/utils/api-error.utils';

type DepartmentFilter = 'All' | Department;

@Component({
  imports: [DatePipe, FormsModule, Icon, ReviewActions, Timeline, DocumentViewer, StatusBadge, KpiCard, ApprovalQueue],
  selector: 'app-pending-approvals',
  styleUrl: './pending-approvals.css',
  templateUrl: './pending-approvals.html',
})
export class PendingApprovals {
  readonly store = inject(DocumentStore);

  private readonly notifications = inject(NotificationService);

  readonly departments: DepartmentFilter[] = [
    'All',
    'Exploration',
    'Production',
    'Drilling'
  ];

  readonly pendingDocuments = this.store.pendingDocuments;

  readonly urgentOnly = signal(false);

  readonly search = signal('');

  readonly statistics = this.store.statistics;

readonly department =
  signal<Department | 'All'>('All');

readonly filteredDocuments = computed(() => {
  const search = this.search().trim().toLowerCase();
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

  readonly selectedId = signal<string | null>(null);

readonly selectedDocument = computed(() => {
  const documents = this.filteredDocuments();

  return documents.find(
    document => document.id === this.selectedId()
  ) ?? documents[0] ?? null;
});

  readonly approvedThisMonth = computed(() => {
    const now = new Date();

    return this.store.documents().filter(document => {
      const date = new Date(document.updatedAt);

      return document.status === 'Approved' &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();
    }).length;
  });

  readonly rejectedCount = computed(() =>
  this.store.documents().filter(
    document => document.status === 'Rejected'
  ).length
);

  readonly averageTurnaround = computed(() => {
    const reviewed = this.store.documents().filter(
      document => document.status !== 'Pending Approval'
    );

    if (!reviewed.length) {
      return 0;
    }

    const totalDays = reviewed.reduce((sum, document) => {
      const submitted = new Date(document.submittedAt).getTime();
      const reviewedAt = new Date(document.updatedAt).getTime();

      return sum + Math.max(
        0,
        (reviewedAt - submitted) / 86400000
      );
    }, 0);

    return Number((totalDays / reviewed.length).toFixed(1));
  });

  departmentCount(department: DepartmentFilter): number {
    return this.store.pendingDocuments().filter(
      document =>
        department === 'All' ||
        document.department === department
    ).length;
  }

  selectDocument(id: string): void {
    if (!this.busy()) {
      this.selectedId.set(id);
    }
  }

  setDepartment(department: DepartmentFilter): void {
    this.department.set(department);
    this.selectedId.set(null);
  }

  readonly busy = signal(false);

async review(action: {
  decision: 'Approved' | 'Rejected';
  remarks: string;
}): Promise<void> {
  const document = this.selectedDocument();

  if (!document || this.busy()) {
    return;
  }

  this.busy.set(true);

  try {
    await this.store.review(
      document.id,
      action.decision,
      action.remarks
    );

    this.notifications.success(
      action.decision === 'Approved'
        ? 'Document approved successfully.'
        : 'Document rejected successfully.'
    );

    this.selectedId.set(null);
  } catch (error) {
    this.notifications.error(
      getApiErrorMessage(error)
    );

    await this.store.load();
  } finally {
    this.busy.set(false);
  }
}
}
