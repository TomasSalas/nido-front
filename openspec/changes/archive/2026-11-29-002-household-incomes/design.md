# Design: 002-household-incomes

## Component Reuse
- Single `HouseholdIncomesForm` component reused across both `InitialSetupPage` (`/configuracion-inicial`) and `HouseholdPage` (`/hogar`), backed by `useAuthStore.updateHouseholdIncomes`.
- Shared `formatClpInput` / `parseClpInput` utilities in `src/shared/utils/format.ts` reused across salary inputs and `ExpenseFormModal`.

## Route Guarding
- `ProtectedRoute` in `src/app/App.tsx` checks `household.incomesConfigured` and redirects newly created households to `/configuracion-inicial` until configured (or explicitly skipped).
