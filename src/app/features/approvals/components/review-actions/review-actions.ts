import { Component, input, output, signal } from '@angular/core';
import { ReviewDecision } from '../../../../core/models/document.model';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../../../shared/components/icon/icon';


export interface ReviewAction {
  decision: 'Approved' | 'Rejected';
  remarks: string;
}

@Component({
  imports: [FormsModule, Icon],
  selector: 'app-review-actions',
  styleUrl: './review-actions.css',
  templateUrl: './review-actions.html',
})
export class ReviewActions {
  readonly busy = input(false);

  readonly submitted = output<ReviewAction>();

  readonly remarks = signal('');
  readonly error = signal('');

  readonly tags = [
    'Missing telemetry data',
    'Incorrect well coordinates',
    'Incomplete permeability correlation',
    'CAD layer mismatch',
    'Technical validation passed'
  ];

  addTag(tag: string): void {
    const current = this.remarks().trim();

    if (current.includes(tag)) {
      return;
    }

    const next = current
      ? `${current}\n${tag}`
      : tag;

    this.remarks.set(next.slice(0, 2000));
    this.error.set('');
  }

  submit(decision: ReviewAction['decision']): void {
  if (this.busy()) {
    return;
  }

  const remarks = this.remarks().trim();

  if (decision === 'Rejected' && !remarks) {
    this.error.set(
      'A rejection comment is required.'
    );

    return;
  }

  if (remarks.length > 1000) {
    this.error.set(
      'The comment cannot exceed 1000 characters.'
    );

    return;
  }

  this.error.set("");

  this.submitted.emit({
    decision,
    remarks
  });
}
}
