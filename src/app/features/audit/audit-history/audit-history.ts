import { Component, computed, inject, signal } from '@angular/core';
import { DocumentStore } from '../../../core/stores/document.store';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../../shared/components/icon/icon';
import { KpiCard } from '../../../shared/components/kpi-card/kpi-card';

@Component({
  imports: [DatePipe, FormsModule, Icon, KpiCard],
  selector: 'app-audit-history',
  styleUrl: './audit-history.css',
  templateUrl: './audit-history.html',
})
export class AuditHistory {
  readonly store = inject(DocumentStore);

  readonly search = signal('');
  readonly actionFilter = signal('All');

  readonly events = computed(() =>
    this.store.myDocuments()
      .flatMap(document =>
        document.history.map(event => ({
          ...event,
          documentId: document.id,
          documentTitle: document.title,
          department: document.department
        }))
      )
      .sort((a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
      )
  );

  readonly actions = computed(() => [
    'All',
    ...new Set(
      this.events().map(event => event.action)
    )
  ]);

  readonly filteredEvents = computed(() => {
    const search = this.search().trim().toLowerCase();
    const action = this.actionFilter();

    return this.events().filter(event => {
      const actionMatch =
        action === 'All' || event.action === action;

      const searchMatch = [
        event.documentId,
        event.documentTitle,
        event.performedBy,
        event.department,
        event.remarks ?? ''
      ].join(' ').toLowerCase().includes(search);

      return actionMatch && searchMatch;
    });
  });

  readonly submissionCount = computed(() =>
    this.events().filter(
      event => event.action === 'Document submitted'
    ).length
  );

  readonly approvalCount = computed(() =>
    this.events().filter(
      event => event.action === 'Approved'
    ).length
  );

  readonly revisionCount = computed(() =>
    this.events().filter(
      event => event.action === 'Needs Revision'
    ).length
  );

  clearFilters(): void {
    this.search.set('');
    this.actionFilter.set('All');
  }
}
