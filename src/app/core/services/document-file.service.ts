import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import {
  DOCUMENT_REPOSITORY
} from '../repositories/document.repository';

import {
  TechnicalDocument
} from '../models/document.model';

@Injectable({
  providedIn: 'root'
})
export class DocumentFileService {
  private readonly repository =
    inject(DOCUMENT_REPOSITORY);

  async createPreviewUrl(
    documentId: string,
    version?: number
  ): Promise<string> {
    const blob = await firstValueFrom(
      this.repository.getFile(
        documentId,
        version,
        false
      )
    );

    return URL.createObjectURL(blob);
  }

  async download(
    document: TechnicalDocument,
    version?: number
  ): Promise<void> {
    const selectedVersion =
      version ?? document.version;

    const versionDetails = document.versions.find(
      item => item.version === selectedVersion
    );

    const fileName =
      versionDetails?.fileName ??
      document.fileName;

    const blob = await firstValueFrom(
      this.repository.getFile(
        document.id,
        selectedVersion,
        true
      )
    );

    const url = URL.createObjectURL(blob);

    const anchor = window.document.createElement('a');

    anchor.href = url;
    anchor.download = fileName;

    window.document.body.appendChild(anchor);

    anchor.click();
    anchor.remove();

    setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  }

  revokePreviewUrl(url: string): void {
    URL.revokeObjectURL(url);
  }
}