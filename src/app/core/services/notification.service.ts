
import { Injectable, signal } from '@angular/core';

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly state = signal<Notification[]>([]);

  readonly notifications = this.state.asReadonly();

  show(
    message: string,
    type: Notification['type'] = 'info'
  ): void {
    const id = crypto.randomUUID();

    this.state.update(items => [
      ...items,
      { id, message, type }
    ]);

    setTimeout(() => this.dismiss(id), 4500);
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  dismiss(id: string): void {
    this.state.update(items =>
      items.filter(item => item.id !== id)
    );
  }
}
