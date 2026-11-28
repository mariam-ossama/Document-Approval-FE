import {
  Component,
  computed,
  input,
  output
} from '@angular/core';

import {
  TechnicalDocument
} from '../../../../core/models/document.model';

import {
  ApprovalCard
} from '../approval-card/approval-card';

import {
  Icon
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-approval-queue',
  standalone: true,
  imports: [ApprovalCard, Icon],
  templateUrl: './approval-queue.html'
})
export class ApprovalQueue {

  readonly documents =
    input.required<TechnicalDocument[]>();

  readonly selectedId =
    input<string | null>(null);

  readonly selectedDocument = output<string>();

  readonly pendingCount = computed(
    () => this.documents().length
  );

  select(documentId: string): void {
    this.selectedDocument.emit(documentId);
  }
}