import { Component, computed, effect, inject, signal, input } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NotificationService } from '../../../../core/services/notification.service';
import { TechnicalDocument } from '../../../../core/models/document.model';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-document-viewer',
  styleUrl: './document-viewer.css',
  templateUrl: './document-viewer.html',
})
export class DocumentViewer {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly notifications = inject(NotificationService);

  readonly document = input.required<TechnicalDocument>();

  readonly zoom = signal(1);
  readonly expanded = signal(false);

  readonly pdfUrl = computed<SafeResourceUrl | null>(() => {
    const document = this.document();

    if (
      document.type !== 'PDF' ||
      !document.fileUrl ||
      !document.fileUrl.startsWith('blob:')
    ) {
      return null;
    }

    return this.sanitizer.bypassSecurityTrustResourceUrl(
      document.fileUrl
    );
  });

  constructor() {
    effect(() => {
      this.document().id;
      this.zoom.set(1);
      this.expanded.set(false);
    });
  }

  zoomIn(): void {
    this.zoom.update(value =>
      Math.min(2, Number((value + 0.2).toFixed(1)))
    );
  }

  zoomOut(): void {
    this.zoom.update(value =>
      Math.max(1, Number((value - 0.2).toFixed(1)))
    );
  }

  resetZoom(): void {
    this.zoom.set(1);
  }

  toggleExpanded(): void {
    this.expanded.update(value => !value);
  }

  download(): void {
    const document = this.document();

    if (!document.fileUrl) {
      this.notifications.show(
        'No downloadable attachment is available for this seed document.'
      );

      return;
    }

    const anchor = window.document.createElement('a');

    anchor.href = document.fileUrl;
    anchor.download = document.fileName;

    anchor.click();
  }
}
