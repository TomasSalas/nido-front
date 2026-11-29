# Specification: Frontend UI & User Flows

## Purpose
Define the user-facing screens, state management, and interactions for Nido.

## Requirements

### Requirement: Authentication Flow
The application SHALL present a clean login and registration screen for unauthenticated users, allowing them to log in, create a new household ("Nido"), or join an existing household via invite code.

### Requirement: Current Month Summary View
The application SHALL provide a monthly summary dashboard showing total CLP committed, paid CLP, pending CLP, payment completion progress, active installments, category breakdown, and quick access to pending items and previous-month copy.

### Requirement: Monthly Expense Ledger & Installments
The application SHALL allow switching between months, creating/editing/deleting expenses (including installment debts such as `3/48`), toggling paid status inline, and filtering by status, installments, or search query.

### Requirement: Copy Previous Month Rollover
The application SHALL allow previewing the previous month's expenses, displaying incremented installment numbers (`3/48 → 4/48`), auto-deselecting completed installments (`48/48`), allowing the user to uncheck unwanted items, and importing the selected items into the current month.
