import {
  Injectable,
  computed,
  inject,
  signal
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import {
  LoginRequest,
  LoginResponse,
  User
} from '../models/user.model';

import { environment } from '../../../environmemts/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly endpoint = `${environment.apiBaseUrl}/auth`;
  private readonly storageKey = 'geoenergy.session';

  private readonly session = signal<LoginResponse | null>(null);

  private expirationTimer?: ReturnType<typeof setTimeout>;

  readonly currentUser = computed(
    () => this.session()?.user ?? null
  );

  readonly accessToken = computed(
    () => this.session()?.accessToken ?? null
  );

  readonly isAuthenticated = computed(
    () => this.session() !== null
  );

  readonly isManager = computed(
    () => this.currentUser()?.role === 'Manager'
  );

  readonly isEngineer = computed(
    () => this.currentUser()?.role === 'Engineer'
  );

  readonly initializing = signal(true);

  async login(request: LoginRequest): Promise<User> {
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(
        `${this.endpoint}/login`,
        request
      )
    );

    this.clearStorage();

    const storage = request.rememberMe
      ? localStorage
      : sessionStorage;

    storage.setItem(
      this.storageKey,
      JSON.stringify(response)
    );

    this.session.set(response);
    this.scheduleExpiration(response.expiresAt);

    return response.user;
  }

  async restoreSession(): Promise<void> {
    try {
      const storage = localStorage.getItem(this.storageKey)
        ? localStorage
        : sessionStorage;

      const rawSession = storage.getItem(this.storageKey);

      if (!rawSession) {
        return;
      }

      const savedSession =
        JSON.parse(rawSession) as LoginResponse;

      const expiration = Date.parse(savedSession.expiresAt);

      if (
        !savedSession.accessToken ||
        !Number.isFinite(expiration) ||
        expiration <= Date.now()
      ) {
        this.clearSession();
        return;
      }

      this.session.set(savedSession);

      const user = await firstValueFrom(
        this.http.get<User>(`${this.endpoint}/me`)
      );

      // Do not restore a session that was cleared
      // while the HTTP request was running.
      if (
        this.accessToken() !== savedSession.accessToken
      ) {
        return;
      }

      const updatedSession = {
        ...savedSession,
        user
      };

      this.session.set(updatedSession);

      storage.setItem(
        this.storageKey,
        JSON.stringify(updatedSession)
      );

      this.scheduleExpiration(updatedSession.expiresAt);
    } catch {
      this.clearSession();
    } finally {
      this.initializing.set(false);
    }
  }

  logout(): void {
    this.clearSession();

    void this.router.navigateByUrl('/login');
  }

  private clearSession(): void {
    if (this.expirationTimer) {
      clearTimeout(this.expirationTimer);
      this.expirationTimer = undefined;
    }

    this.session.set(null);
    this.clearStorage();
  }

  private clearStorage(): void {
    localStorage.removeItem(this.storageKey);
    sessionStorage.removeItem(this.storageKey);
  }

  private scheduleExpiration(expiresAt: string): void {
    if (this.expirationTimer) {
      clearTimeout(this.expirationTimer);
    }

    const delay = Date.parse(expiresAt) - Date.now();

    if (!Number.isFinite(delay) || delay <= 0) {
      this.logout();
      return;
    }

    this.expirationTimer = setTimeout(
      () => this.logout(),
      Math.min(delay, 2_147_483_647)
    );
  }
}