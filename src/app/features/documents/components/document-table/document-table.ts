import { Component, input, output } from '@angular/core';
import { FileFormat, TechnicalDocument } from '../../../../core/models/document.model';
import { Icon } from '../../../../shared/components/icon/icon';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';
import { DatePipe } from '@angular/common';

@Component({
  imports: [Icon, StatusBadge, DatePipe],
  selector: 'app-document-table',
  styleUrl: './document-table.css',
  templateUrl: './document-table.html',
})
export class DocumentTable {
  readonly documents = input.required<TechnicalDocument[]>();
  readonly canEdit = input(true);

  readonly viewDocument = output<TechnicalDocument>();
  readonly reviseDocument = output<TechnicalDocument>();
  readonly downloadDocument = output<TechnicalDocument>();

  formatSize(bytes: number): string {
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  
fileIcon(format: FileFormat): string {
  switch (format) {

    case 'PDF':
      return 'picture_as_pdf';

    case 'PNG':
    case 'JPG':
    case 'JPEG':
      return 'image';

    default:
      return 'description';
  }
}

}
