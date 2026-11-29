# Change Proposal: 003-refresh-tokens

## Summary
Support automatic, silent session renewal in the Nido frontend using the backend's rotating refresh token so partners never lose their session when the 15-minute access token expires.

## Scope
- Persist `nido_auth_token` and `nido_refresh_token` in `localStorage`.
- Single-flight silent refresh lock in `apiRequest` upon `401 Unauthorized` with transparent one-time retry.
- Token synchronization with Zustand `useAuthStore` and best-effort server revocation on logout.

## Status
Archived (2026-11-29)
