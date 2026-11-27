
import { Injectable, computed, signal } from '@angular/core';
import { DEMO_USERS } from '../data/users.data';
import { LoginRequest, User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly storageKey = 'geoenergy-user';

  private readonly userState = signal<User | null>(
    this.restoreSession()
  );

  readonly currentUser = this.userState.asReadonly();

  readonly isAuthenticated = computed(
    () => this.currentUser() !== null
  );

  readonly isManager = computed(
    () => this.currentUser()?.role === 'Manager'
  );

  login(request: LoginRequest): boolean {
    const account = DEMO_USERS.find(
      user =>
        user.username === request.username.trim().toLowerCase() &&
        user.password === request.password
    );

    if (!account) {
      return false;
    }

    const user: User = {
      id: account.id,
      username: account.username,
      fullName: account.fullName,
      role: account.role,
      department: account.department,
      jobTitle: account.jobTitle,
      sector: account.sector
    };

    this.userState.set(user);

    localStorage.removeItem(this.storageKey);
    sessionStorage.removeItem(this.storageKey);

    const storage = request.rememberMe
      ? localStorage
      : sessionStorage;

    storage.setItem(
      this.storageKey,
      JSON.stringify(user)
    );

    return true;
  }

  switchRole(username: string): boolean {
    return this.login({
      username,
      password: 'default123',
      rememberMe: false
    });
  }

  logout(): void {
    this.userState.set(null);

    localStorage.removeItem(this.storageKey);
    sessionStorage.removeItem(this.storageKey);
  }

  private restoreSession(): User | null {
    try {
      const value =
        localStorage.getItem(this.storageKey) ??
        sessionStorage.getItem(this.storageKey);

      return value ? JSON.parse(value) as User : null;
    } catch {
      return null;
    }
  }
}
