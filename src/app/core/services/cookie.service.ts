
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CookieService {

  set(
    name: string,
    value: string,
    expiresAt?: Date
  ): void {

    let cookie =
      `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

    cookie += '; Path=/';
    cookie += '; SameSite=Lax';

    if (expiresAt) {
      cookie += `; Expires=${expiresAt.toUTCString()}`;
    }

    if (window.location.protocol === 'https:') {
      cookie += '; Secure';
    }

    document.cookie = cookie;
  }

  get(name: string): string | null {

    const prefix = `${encodeURIComponent(name)}=`;

    const cookies = document.cookie.split(';');

    for (const item of cookies) {

      const cookie = item.trim();

      if (cookie.startsWith(prefix)) {
        try {
          return decodeURIComponent(
            cookie.substring(prefix.length)
          );
        } catch {
          return null;
        }
      }
    }

    return null;
  }

  delete(name: string): void {

    const secure =
      window.location.protocol === 'https:'
        ? '; Secure'
        : '';

    document.cookie =
      `${encodeURIComponent(name)}=; ` +
      'Max-Age=0; Path=/; SameSite=Lax' +
      secure;
  }

  exists(name: string): boolean {
    return this.get(name) !== null;
  }
}
