import {
  Component,
  input,
  output
} from '@angular/core';

import { DatePipe } from '@angular/common';

import {
  TechnicalDocument,
  FileFormat
} from '../../../../core/models/document.model';

import {
  Icon
} from '../../../../shared/components/icon/icon';

@Component({
  selector: 'app-approval-card',
  standalone: true,
  imports: [Icon, DatePipe],
  templateUrl: './approval-card.html'
})
export class ApprovalCard {

  readonly document =
    input.required<TechnicalDocument>();

  readonly selected = input(false);

  readonly selectedDocument = output<string>();

  select(): void {
    this.selectedDocument.emit(
      this.document().id
    );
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