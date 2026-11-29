# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
React + TypeScript + Vite, Tailwind CSS, Zustand, React Router DOM, React Hook Form + Zod (consuming an Express + Drizzle + PostgreSQL REST API).

## Users
Couples (starting with two partners in Chile, designed to scale to any couple or small household) who sit down once or twice a month—often in the evening on a laptop or phone—to review their shared monthly bills, track ongoing installment debts, and mark what has been paid.

## Product Purpose
Replace fragile spreadsheets and scattered bank notes with a calm, shared monthly expense workspace ("Nido"). Success means both partners can open the current month and know within seconds how much is committed, how much is already paid, what remains pending, and roll over last month's recurring bills and installments (`3/48 → 4/48`) in seconds without re-typing everything.

## Positioning
Built specifically around the real Chilean monthly bill ritual—advancing multi-month installment debts (`cuota 3/48 → 4/48`) with automatic completion detection when rolling over from the previous month—rather than generic expense-splitting apps or noisy personal-finance trackers.

## Operating Context
- Shared household workspace: both partners see and edit the exact same monthly list (no complex split percentages required).
- Amounts are in Chilean Pesos (CLP, integer, formatted as `$185.000`).
- Typical entries include bank loans (e.g., Crédito Banco Estado `3/48`), credit card installments, rent/dividend, utilities, groceries, subscriptions.
- Month-by-month navigation with a dedicated "Copiar mes anterior" workflow that previews each item, auto-increments active installments, excludes finished debts, and lets the user uncheck items before importing.

## Capabilities and Constraints
- Authentication: Login and registration (create a new household or join via 6-character invite code).
- Current month summary dashboard (KPIs, paid vs pending progress, category breakdown, pending items).
- Full monthly expenses ledger with search, status/installment filters, inline paid toggle, add/edit form, and delete confirmation.
- Copy previous month rollover modal with automatic installment increment (`current + 1 / total`) and finished-debt exclusion.
- Spanish (`es-CL`) interface copy throughout.
- No fabricated testimonials, pricing tiers, or commercial claims.

## Brand Commitments
- Name: **Nido**
- Tone: Clear, warm, trustworthy, financial-ledger precision without corporate bank stiffness.

## Evidence on Hand
- Greenfield application. Demo seed data (realistic Chilean household expenses such as Crédito Banco Estado, Dividendo/Arriendo, Luz, Internet, Supermercado) will be seeded in PostgreSQL for immediate testing and clearly usable as a demo account.

## Product Principles
1. **Clarity over clutter:** Monthly totals, paid vs pending balance, and installment progress must be readable at a glance with tabular numerals.
2. **Zero re-typing:** Rolling over a month should feel effortless, transparent, and reversible.
3. **Shared truth:** Both partners see the exact same calm, structured ledger.
4. **Honest states:** Empty months, finished installments, loading, and API errors communicate clearly in plain Spanish with direct next actions.
