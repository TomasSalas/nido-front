# Change Proposal: 002-household-incomes

## Summary
Introduce an initial salary configuration flow when a household has not yet set up monthly incomes, allow editing salaries anytime in Mi Nido with live CLP formatting, and display household income and remaining available balance in Resumen mensual.

## Scope
- Dedicated `/configuracion-inicial` route shown automatically when `household.incomesConfigured === false`.
- Reusable `HouseholdIncomesForm` with live Chilean thousand-separator formatting (`$ 2.600.000 CLP`) and live household sum.
- Updated `DashboardPage` showing Disponible del mes, Ingresos, Comprometido, Pendiente, and the 3-segment salary allocation bar.

## Status
Archived (2026-11-29)
