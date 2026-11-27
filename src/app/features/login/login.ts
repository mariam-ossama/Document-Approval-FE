import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { DEMO_USERS } from '../../core/data/users.data';
import { DemoUser } from '../../core/models/user.model';
import { Icon } from '../../shared/components/icon/icon';

@Component({
  imports: [Icon, ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly users = DEMO_USERS;

  readonly selectedProfile = signal<DemoUser | null>(null);
  readonly showPassword = signal(false);
  readonly error = signal('');

  readonly loginForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    rememberMe: [false]
  });

  selectProfile(user: DemoUser): void {
    this.selectedProfile.set(user);

    this.loginForm.patchValue({
      username: user.username,
      password: user.password
    });

    this.error.set('');
  }

  clearProfile(): void {
    this.selectedProfile.set(null);

    this.loginForm.reset({
      username: '',
      password: '',
      rememberMe: false
    });

    this.error.set('');
  }

  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  submit(): void {
    this.error.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const success = this.auth.login(
      this.loginForm.getRawValue()
    );

    if (!success) {
      this.error.set('Invalid username or password.',);
      return;
    }

    const destination = this.auth.isManager()
      ? '/pending-approvals'
      : '/documents-dashboard';

    void this.router.navigateByUrl(destination);
  }
}
