export const AUTH_CONFIG = {
  backendBaseUrl: 'http://localhost:8080',
  googleAuthorizationPath: '/oauth2/authorization/google',
  logoutPath: '/logout'
} as const;

export function buildBackendUrl(path: string): string {
  return `${AUTH_CONFIG.backendBaseUrl}${path}`;
}

export function buildWebSocketUrl(path: string): string {
  const url = new URL(buildBackendUrl(path));

  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';

  return url.toString();
}

export function getGoogleAuthorizationUrl(): string {
  return buildBackendUrl(AUTH_CONFIG.googleAuthorizationPath);
}

export function getLogoutUrl(): string {
  return buildBackendUrl(AUTH_CONFIG.logoutPath);
}
