import { Component , computed, input } from '@angular/core';
import { DocumentStatus } from '../../../core/models/document.model';
import { Icon } from '../icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-status-badge',
  styleUrl: './status-badge.css',
  templateUrl: './status-badge.html',
})
export class StatusBadge {
  readonly status = input.required<DocumentStatus>();

  readonly badgeClass = computed(() => {
    switch (this.status()) {

      case 'Pending Approval':
        return 'bg-amber-100 text-amber-800';

      case 'Approved':
        return 'bg-emerald-100 text-emerald-800';

      case 'Rejected':
        return 'bg-error-container text-on-error-container';

      default:
        return 'bg-surface-container text-on-surface';
    }
  });

  readonly icon = computed(() => {
    switch (this.status()) {

      case 'Pending Approval':
        return 'hourglass_top';

      case 'Approved':
        return 'verified';

      case 'Rejected':
        return 'cancel';

      default:
        return 'help';
    }
  });
}
