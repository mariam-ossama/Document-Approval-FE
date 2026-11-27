import { Component, input, output } from '@angular/core';
import { TechnicalDocument } from '../../../../core/models/document.model';
import { Icon } from '../../../../shared/components/icon/icon';
import { DatePipe } from '@angular/common';

@Component({
  imports: [Icon, DatePipe],
  selector: 'app-approval-card',
  styleUrl: './approval-card.css',
  templateUrl: './approval-card.html',
})
export class ApprovalCard {
  readonly document = input.required<TechnicalDocument>();
  readonly selected = input(false);

  readonly selectedDocument = output<string>();
}
