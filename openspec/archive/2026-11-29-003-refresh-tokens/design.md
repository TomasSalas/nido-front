# Design: 003-refresh-tokens

## Single-Flight Refresh Architecture (`src/shared/api/http.ts`)
- A module-scoped `inflightRefresh: Promise<string | null> | null` guarantees that concurrent `401` responses share a single `POST /api/auth/refresh` call, avoiding rotation race conditions.
- `subscribeTokenChanges` keeps `useAuthStore` synchronized whenever a silent refresh rotates tokens or clears an expired session.
- `logout()` clears local tokens immediately and fires a best-effort `POST /api/auth/logout` with `skipRefresh: true`.
