interface JwtPayload {
  exp?: number;
}

export function decodeJwt(
  token: string
): JwtPayload | null {

  try {

    const parts = token.split('.');

    if (parts.length !== 3) {
      return null;
    }

    const base64 = parts[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const padded = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      '='
    );

    const decoded = atob(padded);

    const bytes = Uint8Array.from(
      decoded,
      character => character.charCodeAt(0)
    );

    return JSON.parse(
      new TextDecoder().decode(bytes)
    ) as JwtPayload;

  } catch {
    return null;
  }
}

export function getTokenExpiration(
  token: string
): Date | null {

  const payload = decodeJwt(token);

  if (
    typeof payload?.exp !== 'number' ||
    !Number.isFinite(payload.exp)
  ) {
    return null;
  }

  const expiration = new Date(payload.exp * 1000);

  return Number.isNaN(expiration.getTime())
    ? null
    : expiration;
}

export function isTokenExpired(
  token: string
): boolean {

  const expiration = getTokenExpiration(token);

  if (!expiration) {
    return true;
  }

  return expiration.getTime() <= Date.now();
}