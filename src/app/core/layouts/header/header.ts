import {
  Component,
  inject,
  output,
  signal
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  AuthService
} from '../../services/auth.service';

import {
  Icon
} from '../../../shared/components/icon/icon';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    Icon
  ],
  templateUrl: './header.html'
})
export class Header {
  readonly auth = inject(AuthService);

  readonly menuToggle = output<void>();

  readonly profileOpen = signal(false);

  toggleProfile(): void {
    this.profileOpen.update(value => !value);
  }

  logout(): void {
    this.profileOpen.set(false);
    this.auth.logout();
  }
}