import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';
import { Icon } from '../icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-toast',
  styleUrl: './toast.css',
  templateUrl: './toast.html',
})
export class Toast {
  readonly service = inject(NotificationService);
}
