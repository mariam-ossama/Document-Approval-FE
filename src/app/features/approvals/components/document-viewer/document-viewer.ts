
import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal
} from '@angular/core';

import {
  DomSanitizer
} from '@angular/platform-browser';

import {
  TechnicalDocument
} from '../../../../core/models/document.model';

import {
  DocumentFileService
} from '../../../../core/services/document-file.service';

import {
  NotificationService
} from '../../../../core/services/notification.service';

import {
  getApiErrorMessage
} from '../../../../core/utils/api-error.utils';

import {
  Icon
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-document-viewer',
  standalone: true,
  imports: [Icon],
  templateUrl: './document-viewer.html',
  styleUrl: './document-viewer.css'
})
export class DocumentViewer {
  private readonly files = inject(DocumentFileService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly notification = inject(NotificationService);

  readonly document =
    input.required<TechnicalDocument>();

  readonly previewUrl = signal<string | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly zoom = signal(100);
  readonly expanded = signal(false);

  readonly selectedVersion =
    signal<number | null>(null);

  readonly activeVersion = computed(() => {
    const document = this.document();

    return document.versions.find(
      version =>
        version.version === this.selectedVersion()
    ) ?? document.versions.find(
      version => version.version === document.version
    );
  });

  readonly isPdf = computed(() =>
    (
      this.activeVersion()?.fileFormat ??
      this.document().fileFormat
    ) === 'PDF'
  );

  readonly pdfUrl = computed(() => {
    const url = this.previewUrl();

    if (!url || !this.isPdf()) {
      return null;
    }

    return this.sanitizer
      .bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    effect(() => {
      const document = this.document();

      this.selectedVersion.set(document.version);
      this.zoom.set(100);
      this.expanded.set(false);
    });

    effect(onCleanup => {
      const document = this.document();
      const version =
        this.selectedVersion() ?? document.version;

      let disposed = false;
      let objectUrl: string | null = null;

      this.loading.set(true);
      this.error.set(null);
      this.previewUrl.set(null);

      void this.files
        .createPreviewUrl(document.id, version)
        .then(url => {
          if (disposed) {
            this.files.revokePreviewUrl(url);
            return;
          }

          objectUrl = url;
          this.previewUrl.set(url);
        })
        .catch(error => {
          if (!disposed) {
            this.error.set(
              getApiErrorMessage(error)
            );
          }
        })
        .finally(() => {
          if (!disposed) {
            this.loading.set(false);
          }
        });

      onCleanup(() => {
        disposed = true;

        if (objectUrl) {
          this.files.revokePreviewUrl(objectUrl);
        }
      });
    });
  }

  selectVersion(version: number): void {
    this.selectedVersion.set(version);
    this.zoom.set(100);
  }

  zoomIn(): void {
    this.zoom.update(
      value => Math.min(value + 25, 200)
    );
  }

  zoomOut(): void {
    this.zoom.update(
      value => Math.max(value - 25, 50)
    );
  }

  toggleExpanded(): void {
    this.expanded.update(value => !value);
  }

  async download(): Promise<void> {
    try {
      await this.files.download(
        this.document(),
        this.selectedVersion() ??
          this.document().version
      );
    } catch (error) {
      this.notification.error(
        getApiErrorMessage(error)
      );
    }
  }
}
