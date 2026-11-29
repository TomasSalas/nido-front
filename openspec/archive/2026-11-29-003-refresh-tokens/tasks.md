# Tasks: 003-refresh-tokens (Frontend)

- [x] Add `REFRESH_TOKEN_KEY` and token storage/subscription helpers in `src/shared/api/http.ts`.
- [x] Implement single-flight `refreshAccessTokenSingleFlight()` lock and transparent `401` retry in `apiRequest()`.
- [x] Update `useAuthStore` (`src/features/auth/auth.store.ts`) to store `refreshToken` on `login`/`register`, sync tokens on silent refresh, and call `POST /api/auth/logout` on `logout()`.
- [x] Handle cold-start hydration (`hydrate()`) when `token` is expired but `refreshToken` is still valid.
- [x] Add `src/vite-env.d.ts` for strict Vite `import.meta.env` typing.
- [x] Update `openspec/specs/ui-flows/spec.md` with silent session renewal requirements.
- [x] Verify with `pnpm build` and push to GitHub Actions CI/CD.
