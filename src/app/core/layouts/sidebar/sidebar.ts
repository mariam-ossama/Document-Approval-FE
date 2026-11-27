import { Component, inject, input, output } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Icon } from '../../../shared/components/icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  readonly auth = inject(AuthService);

  readonly mobileOpen = input(false);
  readonly closed = output<void>();
}
