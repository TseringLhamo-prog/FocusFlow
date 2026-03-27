export const AUTH_CONFIG = {
  backendBaseUrl: 'http://localhost:8080',
  googleAuthorizationPath: '/oauth2/authorization/google'
} as const;

export function getGoogleAuthorizationUrl(): string {
  return `${AUTH_CONFIG.backendBaseUrl}${AUTH_CONFIG.googleAuthorizationPath}`;
}
