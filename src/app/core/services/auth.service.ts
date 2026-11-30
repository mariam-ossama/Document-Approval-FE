
import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import {
  User,
  LoginRequest,
  LoginResponse
} from '../models/user.model';

import { CookieService } from './cookie.service';

import {
  getTokenExpiration,
  isTokenExpired
} from '../utils/jwt.utlis';

import {
  environment
} from '../../../environmemts/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cookies = inject(CookieService);

  private readonly apiUrl =
    `${environment.apiBaseUrl.replace(/\/$/, '')}/auth`;

  private readonly tokenKey =
    'geoenergy_access_token';

  private readonly userState =
    signal<User | null>(null);

  private readonly tokenState =
    signal<string | null>(null);

  private expirationTimer:
    ReturnType<typeof setTimeout> | undefined;

  private restorePromise:
    Promise<void> | null = null;

  readonly currentUser =
    this.userState.asReadonly();

  readonly accessToken =
    this.tokenState.asReadonly();

  readonly initialized = signal(false);

  readonly isAuthenticated = computed(() =>
    this.currentUser() !== null &&
    this.accessToken() !== null
  );

  readonly isManager = computed(() =>
    this.currentUser()?.role === 'Manager'
  );

  readonly isEngineer = computed(() =>
    this.currentUser()?.role === 'Engineer'
  );

  readonly homeRoute = computed(() =>
    this.isManager()
      ? '/pending-approvals'
      : '/documents-dashboard'
  );

  
async login(request: LoginRequest): Promise<void> {

  const response = await firstValueFrom(
    this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      request
    )
  );

  const token = response.accessToken;

  if (!token || isTokenExpired(token)) {
    throw new Error(
      'The server returned an invalid or expired token.'
    );
  }

  const expiration = getTokenExpiration(token);

  if (!expiration) {
    throw new Error(
      'Unable to determine token expiration.'
    );
  }

  // Remove any previously persisted token.
  this.cookies.delete(this.tokenKey);

  // Persist the token only when Remember Me is checked.
  if (request.rememberMe) {
    this.cookies.set(
      this.tokenKey,
      token,
      expiration
    );
  }

  // Always maintain the authenticated session in memory.
  this.tokenState.set(token);
  this.userState.set(response.user);

  // Automatically terminate the session when the JWT expires.
  this.scheduleExpiration(token);

  this.initialized.set(true);
}


  restoreSession(): Promise<void> {

    if (this.initialized()) {
      return Promise.resolve();
    }

    if (!this.restorePromise) {

      this.restorePromise =
        this.restoreSessionInternal()
          .finally(() => {
            this.restorePromise = null;
          });
    }

    return this.restorePromise;
  }

  private async restoreSessionInternal(): Promise<void> {

    const token = this.cookies.get(this.tokenKey);

    try {

      if (!token || isTokenExpired(token)) {
        this.clearSession();
        return;
      }

      // Set token before calling /me so that the
      // interceptor can attach the Authorization header.

      this.tokenState.set(token);

      const user = await firstValueFrom(
        this.http.get<User>(
          `${this.apiUrl}/me`
        )
      );

      // Ignore responses belonging to a cleared session.

      if (this.accessToken() !== token) {
        return;
      }

      if (isTokenExpired(token)) {
        this.clearSession();
        return;
      }

      this.userState.set(user);
      this.scheduleExpiration(token);

    } catch (error) {

      if (this.accessToken() === token) {

        if (
          error instanceof HttpErrorResponse &&
          (error.status === 401 || error.status === 403)
        ) {
          this.clearSession();
        } else {
          // Do not delete a potentially valid cookie
          // because the backend is temporarily unavailable.

          this.tokenState.set(null);
          this.userState.set(null);
        }
      }

    } finally {
      this.initialized.set(true);
    }
  }

  getValidToken(): string | null {

    const token = this.accessToken();

    if (!token) {
      return null;
    }

    if (isTokenExpired(token)) {
      this.logout();
      return null;
    }

    return token;
  }

  logout(): void {

    this.clearSession();

    void this.router.navigateByUrl(
      '/login',
      { replaceUrl: true }
    );
  }

  private clearSession(): void {

    this.cookies.delete(this.tokenKey);

    this.tokenState.set(null);
    this.userState.set(null);

    if (this.expirationTimer !== undefined) {
      clearTimeout(this.expirationTimer);
      this.expirationTimer = undefined;
    }
  }

  private scheduleExpiration(token: string): void {

    if (this.expirationTimer !== undefined) {
      clearTimeout(this.expirationTimer);
    }

    const expiration = getTokenExpiration(token);

    if (!expiration) {
      return;
    }

    const remaining =
      expiration.getTime() - Date.now();

    if (remaining <= 0) {
      this.logout();
      return;
    }

    this.expirationTimer = setTimeout(() => {

      if (this.accessToken() === token) {

        if (isTokenExpired(token)) {
          this.logout();
        } else {
          this.scheduleExpiration(token);
        }
      }

    }, Math.min(remaining, 2147483647));
  }
}
