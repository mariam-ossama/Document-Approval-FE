import { Component, inject, output, signal } from '@angular/core';
import { DEMO_USERS } from '../../data/users.data';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Icon } from '../../../shared/components/icon/icon';

@Component({
  imports: [Icon],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly users = DEMO_USERS;
  readonly menuToggle = output<void>();
  readonly profileOpen = signal(false);
  readonly language = signal<'en' | 'ar'>('en');

  switchRole(username: string): void {
    if (this.auth.switchRole(username)) {
      this.profileOpen.set(false);

      void this.router.navigateByUrl(
        this.auth.isManager()
          ? '/pending-approvals'
          : '/documents-dashboard'
      );
    }
  }

  setLanguage(language: 'en' | 'ar'): void {
    this.language.set(language);

    document.documentElement.lang = language;
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
