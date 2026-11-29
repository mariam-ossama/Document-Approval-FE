
import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';

import {
  AuthService
} from '../../core/services/auth.service';

import {
  Icon
} from '../../shared/components/icon/icon';

import {
  getApiErrorMessage
} from '../../core/utils/api-error.utils';

@Component({
  imports: [
    Icon,
    ReactiveFormsModule
  ],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html'
})
export class Login {

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly showPassword = signal(false);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({

    username: [
      '',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.maxLength(128)
      ]
    ],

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
        this.auth.homeRoute(),
        { replaceUrl: true }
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
