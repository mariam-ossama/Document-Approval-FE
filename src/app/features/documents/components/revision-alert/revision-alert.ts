import { Component, output, input } from '@angular/core';
import { TechnicalDocument } from '../../../../core/models/document.model';
import { Icon } from '../../../../shared/components/icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-revision-alert',
  styleUrl: './revision-alert.css',
  templateUrl: './revision-alert.html',
})
export class RevisionAlert {
  readonly document = input.required<TechnicalDocument>();

  readonly revise = output<TechnicalDocument>();
}
