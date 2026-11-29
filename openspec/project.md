# Nido — Frontend OpenSpec Project Context

## Purpose
Web application for **Nido**, a calm, high-clarity shared monthly expense manager for couples in Chile (CLP) and extensible to any household.

## Tech Stack
- **Framework:** React 19 + TypeScript + Vite
- **Routing:** React Router DOM v7
- **State Management:** Zustand
- **Forms & Validation:** React Hook Form + Zod (`@hookform/resolvers`)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Design System & Web Standards:** Impeccable + Google Chrome `modern-web-guidance`

## Architecture Conventions (Clean Code)
- `src/app/` — Router, providers, protected route guards, app shell layout.
- `src/features/auth/` — Login & registration flows, Zustand auth store.
- `src/features/dashboard/` — Current month summary view, category breakdown, payment progress, quick rollover CTA.
- `src/features/expenses/` — Month-by-month expense ledger, installment progress (`3/48`), add/edit form modal, copy-previous-month rollover modal, delete confirmation dialog.
- `src/features/household/` — Shared space settings & partner invite code.
- `src/shared/` — Typed API client, CLP currency & Chilean month formatters, reusable UI primitives (accessible `<dialog>`, buttons, badges, inputs).

## Core User Flows
1. **Login / Registro:** Enter existing account, create a new Nido, or join partner's Nido with an invite code.
2. **Resumen del mes actual:** Immediate visibility of total monthly budget, paid vs pending CLP, payment progress, active installment debts, and category breakdown.
3. **Gestión de gastos mes a mes:** Navigate across months, add expenses (single, fixed monthly, or installment debts like `Crédito Banco Estado — Cuota 3/48`), toggle paid status inline, edit, or delete.
4. **Copiar mes anterior:** One-click preview of the previous month's items showing automatic installment increments (`3/48 → 4/48`), auto-excluding finished debts (`48/48`), with checkboxes so the couple can drop unwanted items before confirming.
