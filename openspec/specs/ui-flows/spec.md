# Specification: Frontend UI & User Flows

## Purpose
Define the user-facing screens, state management, and interactions for Nido.

## Requirements

### Requirement: Authentication Flow & Silent Session Renewal
The application SHALL present a clean login and registration screen (desktop split-screen; centered mobile card without top bar and with reserved validation error slots to avoid layout shift), allowing users to log in, create a new household ("Nido"), or join an existing household via invite code. Expired access tokens SHALL be renewed silently via single-flight refresh token rotation without interrupting the user.

### Requirement: Initial Household Salary Setup
The application SHALL route authenticated households with `incomesConfigured === false` to `/configuracion-inicial` to enter each member's monthly net salary in live-formatted CLP (`$ 2.600.000 CLP`), and SHALL allow editing salaries anytime in Mi Nido (`/hogar`).

### Requirement: Current Month Summary View
The application SHALL provide a monthly summary dashboard showing Disponible del mes as the primary metric, a salary allocation bar with its paid and pending totals, the first five pending payments (excluding `$0` items) with a link to the rest, active installment progress bars, and category breakdown.

### Requirement: Monthly Expense Ledger & Installments
The application SHALL allow switching between months, always listing expenses alphabetically by name (no user-selectable sorting), creating/editing/deleting expenses with live CLP formatting (`$0` allowed), an optional client number for non-installment expenses, and installment debts (`3/48`), toggling paid status optimistically without losing scroll position, and filtering by status, installments, or search query. Selecting anywhere on an expense row SHALL open it for editing, and deleting SHALL be available from that form with a confirmation.

### Requirement: Copy Previous Month Rollover
The application SHALL allow previewing the previous month's expenses, displaying incremented installment numbers (`3/48 → 4/48`), auto-deselecting completed installments (`48/48`), allowing the user to uncheck unwanted items, and importing the selected items into the current month.

### Requirement: Savings
The application SHALL provide `/ahorros` with the shared balance, a monthly balance chart (from two months on) with its table, the list of entries, and a form for manual movements. The expense form SHALL offer a toggle to pay from savings, and those expenses SHALL be labeled in the ledger and left out of the salary balance.
