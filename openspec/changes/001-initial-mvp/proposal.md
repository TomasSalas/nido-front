# Change Proposal: 001-initial-mvp

## Summary
Bootstrap the Nido frontend with React 19, TypeScript, Vite, Tailwind CSS v4, Zustand, React Router DOM v7, and React Hook Form + Zod, crafted with Impeccable and Google Chrome `modern-web-guidance`.

## Scope
- Authentication screens (Login, Register with create/join household).
- Shared App Shell with month navigator and clean navigation (`Resumen`, `Gastos`, `Mi Nido`).
- Monthly summary dashboard (KPIs, progress bar, category breakdown, pending list, rollover CTA).
- Monthly expenses ledger with installment badges/bars (`3/48`), inline paid toggle, add/edit modal, delete confirmation `<dialog>`, and "Copiar mes anterior" preview modal.
- Household settings view with shareable invite code.

## Status
Implemented (verified with TypeScript + Vite production build and Impeccable detector: 0 findings)
