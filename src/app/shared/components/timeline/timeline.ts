import { Component,input } from '@angular/core';
import { AuditEvent } from '../../../core/models/document.model';
import { DatePipe } from '@angular/common';

@Component({
  imports: [DatePipe],
  selector: 'app-timeline',
  styleUrl: './timeline.css',
  templateUrl: './timeline.html',
})
export class Timeline {
  readonly events = input.required<AuditEvent[]>();
}
