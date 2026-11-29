# Tasks: 003-refresh-tokens (Frontend)

- [ ] Add `REFRESH_TOKEN_KEY` and token storage helpers in `src/shared/api/http.ts`.
- [ ] Implement single-flight `refreshAccessToken()` lock and transparent `401` retry in `apiRequest()`.
- [ ] Update `useAuthStore` (`src/features/auth/auth.store.ts`) to store `refreshToken` on `login`/`register`, sync tokens on silent refresh, and call `POST /api/auth/logout` on `logout()`.
- [ ] Handle cold-start hydration (`hydrate()`) when `token` is expired but `refreshToken` is still valid.
- [ ] Update `openspec/specs/ui-flows/spec.md` with silent session renewal requirements.
- [ ] Verify with `pnpm typecheck`, `pnpm build`, and manual test with an expired access token.
