import { Component, HostListener, input, output } from '@angular/core';
import { TechnicalDocument } from '../../../../core/models/document.model';
import { Icon } from '../../../../shared/components/icon/icon';
import { Timeline } from '../../../../shared/components/timeline/timeline';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import {DocumentViewer} from '../../../approvals/components/document-viewer/document-viewer';

@Component({
  imports: [Icon, Timeline, StatusBadge, DocumentViewer],
  selector: 'app-feedback-drawer',
  styleUrl: './feedback-drawer.css',
  templateUrl: './feedback-drawer.html',
})
export class FeedbackDrawer {
  readonly document = input.required<TechnicalDocument>();
  readonly canRevise = input(false);

  readonly closed = output<void>();
  readonly revise = output<TechnicalDocument>();
  readonly download = output<TechnicalDocument>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }
}
