import { User } from './../../core/models/user.model';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { Icon } from '../../shared/components/icon/icon';
import { getApiErrorMessage } from '../../core/utils/api-error.utils';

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

  readonly selectedProfile = signal<User | null>(null);
 readonly showPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    rememberMe: [false]
  });



  togglePassword(): void {
    this.showPassword.update(value => !value);
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.busy()) {
      this.form.markAllAsTouched();
      return;
    }

    this.busy.set(true);
    this.error.set(null);

    try {
      const values = this.form.getRawValue();

      await this.auth.login({
        username: values.username.trim(),
        password: values.password,
        rememberMe: values.rememberMe
      });

      await this.router.navigateByUrl(
        '/documents-dashboard'
      );
    } catch (error) {
      this.error.set(
        getApiErrorMessage(
          error,
          'Unable to sign in.'
        )
      );
    } finally {
      this.busy.set(false);
    }
  }
}
