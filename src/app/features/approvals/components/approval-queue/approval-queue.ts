import { Component, computed, input, output } from '@angular/core';
import { TechnicalDocument } from '../../../../core/models/document.model';
import { Icon } from '../../../../shared/components/icon/icon';
import { ApprovalCard } from '../approval-card/approval-card';

@Component({
  imports: [Icon, ApprovalCard],
  selector: 'app-approval-queue',
  styleUrl: './approval-queue.css',
  templateUrl: './approval-queue.html',
})
export class ApprovalQueue {
  readonly documents = input.required<TechnicalDocument[]>();
  readonly selectedId = input<string | null>(null);

  readonly selectedDocument = output<string>();

  readonly criticalCount = computed(() =>
    this.documents().filter(
      document => document.priority === 'Critical'
    ).length
  );
}
