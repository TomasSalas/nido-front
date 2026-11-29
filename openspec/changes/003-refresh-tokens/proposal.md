# Change Proposal: 003-refresh-tokens

## Summary
Support automatic, silent session renewal in the Nido frontend using the backend's rotating refresh token so partners never lose their session when the 15-minute access token expires.

## Design

### Token Storage (`src/shared/api/http.ts`)
- Store `nido_auth_token` (access JWT) and `nido_refresh_token` in `localStorage`.
- Provide clean helpers (`setAuthTokens`, `clearAuthTokens`, `getRefreshToken`).

### Single-Flight Silent Refresh (`apiRequest`)
- When any authenticated API request returns HTTP `401` (excluding `/api/auth/login`, `/api/auth/register`, and `/api/auth/refresh`):
  1. If a refresh request is already in flight, await the same shared `Promise` (prevents race conditions when multiple requests fail with `401` simultaneously—critical because refresh tokens rotate!).
  2. Call `POST /api/auth/refresh` with the stored `refreshToken`.
  3. On success: persist the new `(token, refreshToken)` pair, sync Zustand `auth.store`, and transparently retry the original request once with the new Bearer token.
  4. On failure: clear tokens, reset auth state, and redirect cleanly to `/login`.

### Logout Flow (`auth.store.ts`)
- Call `POST /api/auth/logout` with the current `refreshToken` (best-effort) before clearing local tokens and Zustand state.

## Status
Implemented (verified with pnpm build + pushed to Cloud Run via GitHub Actions)
