# Change Proposal: 002-household-incomes

## Summary
Introduce an initial salary configuration flow when a household has not yet set up monthly incomes, allow editing salaries anytime in Mi Nido, and display household income and remaining available balance in Resumen mensual.

## Scope
- New `/bienvenida` onboarding route shown automatically when `household.incomesConfigured === false` (with option to save salaries or continue later).
- Editable monthly salary inputs per member in `HouseholdPage` (`Mi Nido`).
- Updated `DashboardPage` showing Total Ingresos, Total Gastos, Disponible del mes, and Pagado/Pendiente.

## Status
Implemented
