import {
  Component,
  input,
  output,
  signal
} from '@angular/core';

import { FormsModule } from '@angular/forms';

import {
  Icon
} from '../../../../shared/components/icon/icon';

export interface ReviewAction {
  decision: 'Approved' | 'Rejected';
  remarks: string;
}

@Component({
  selector: 'app-review-actions',
  standalone: true,
  imports: [FormsModule, Icon],
  templateUrl: './review-actions.html'
})
export class ReviewActions {

  readonly busy = input(false);

  readonly submitted =
    output<ReviewAction>();

  readonly remarks = signal('');

  readonly error =
    signal<string | null>(null);

  submit(
    decision: ReviewAction['decision']
  ): void {

    if (this.busy()) {
      return;
    }

    const remarks = this.remarks().trim();

    if (
      decision === 'Rejected' &&
      !remarks
    ) {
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

    this.error.set(null);

    this.submitted.emit({
      decision,
      remarks
    });
  }
}