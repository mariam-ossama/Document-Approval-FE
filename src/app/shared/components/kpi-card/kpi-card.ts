import { Component, input } from '@angular/core';
import { Icon } from '../icon/icon';
import { DecimalPipe } from '@angular/common';

@Component({
  imports: [Icon, DecimalPipe],
  selector: 'app-kpi-card',
  styleUrl: './kpi-card.css',
  templateUrl: './kpi-card.html',
})
export class KpiCard {
   readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly icon = input.required<string>();
  readonly description = input('');
  readonly progress = input(0);
  readonly danger = input(false);
  readonly showProgress = input(true);
}
