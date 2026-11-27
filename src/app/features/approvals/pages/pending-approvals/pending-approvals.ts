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

  readonly department = signal<DepartmentFilter>('All');
  readonly search = signal('');
  readonly urgentOnly = signal(false);

  readonly selectedId = signal<string | null>(null);
  readonly busy = signal(false);

  readonly filteredDocuments = computed(() => {
    const department = this.department();
    const search = this.search().trim().toLowerCase();
    const urgent = this.urgentOnly();

    return this.store.pendingDocuments().filter(document => {
      const departmentMatch =
        department === 'All' ||
        document.department === department;

      const searchMatch = [
        document.title,
        document.id,
        document.wellId,
        document.authorName,
        document.fileName
      ].join(' ').toLowerCase().includes(search);

      const urgentMatch =
        !urgent ||
        document.priority === 'Critical' ||
        document.slaHours <= 4;

      return departmentMatch && searchMatch && urgentMatch;
    });
  });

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

  readonly revisionCount = computed(() =>
    this.store.documents().filter(
      document => document.status === 'Needs Revision'
    ).length
  );

  readonly averageTurnaround = computed(() => {
    const reviewed = this.store.documents().filter(
      document => document.status !== 'Pending Review'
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

  async review(action: ReviewAction): Promise<void> {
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
          ? `${document.id} approved successfully.`
          : `${document.id} returned for revision.`
      );

      this.selectedId.set(null);

    } catch (error) {
      this.notifications.error(
        error instanceof Error
          ? error.message
          : 'Unable to record the review decision.'
      );

    } finally {
      this.busy.set(false);
    }
  }
}
