export const authConfig = {
    clientId: 'oauth2-pkce-client',
    authorizationEndpoint: import.meta.env.VITE_KEYCLOAK_AUTH_URL,
    tokenEndpoint: import.meta.env.VITE_KEYCLOAK_TOKEN_URL,
    redirectUri: import.meta.env.VITE_REDIRECT_URI,
    scope: 'openid profile email offline_access',
    onRefreshTokenExpire: (event) => event.logIn(),
  }