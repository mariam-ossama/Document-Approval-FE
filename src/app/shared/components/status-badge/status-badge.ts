import { Component , input } from '@angular/core';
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
}
