# Specification: Frontend UI & User Flows

## Purpose
Define the user-facing screens, state management, and interactions for Nido.

## Requirements

### Requirement: Authentication Flow & Silent Session Renewal
The application SHALL present a clean login and registration screen (desktop split-screen; centered mobile card without top bar and with reserved validation error slots to avoid layout shift), allowing users to log in, create a new household ("Nido"), or join an existing household via invite code. Expired access tokens SHALL be renewed silently via single-flight refresh token rotation without interrupting the user.

### Requirement: Initial Household Salary Setup
The application SHALL route authenticated households with `incomesConfigured === false` to `/configuracion-inicial` to enter each member's monthly net salary in live-formatted CLP (`$ 2.600.000 CLP`), and SHALL allow editing salaries anytime in Mi Nido (`/hogar`).

### Requirement: Current Month Summary View
The application SHALL provide a monthly summary dashboard showing Disponible del mes as the primary metric, supporting Ingresos / Comprometido / Pendiente totals, a 3-segment salary allocation bar, a paginated pending-payments list (excluding `$0` items), active installment progress bars, and category breakdown.

### Requirement: Monthly Expense Ledger & Installments
The application SHALL allow switching between months, sorting by column (`Gasto`, `Estado`, `Vence`, `Monto`), creating/editing/deleting expenses with live CLP formatting and installment debts (`3/48`), toggling paid status optimistically without losing scroll position, and filtering by status, installments, or search query.

### Requirement: Copy Previous Month Rollover
The application SHALL allow previewing the previous month's expenses, displaying incremented installment numbers (`3/48 → 4/48`), auto-deselecting completed installments (`48/48`), allowing the user to uncheck unwanted items, and importing the selected items into the current month.
