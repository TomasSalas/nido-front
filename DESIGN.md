# Design System — Nido (Azul Tinta & Papel Crema)

## Visual World
- **Mode:** Operate (code-led, `seed:283f56d080445edc`)
- **Physical Scene:** A couple sitting together in the evening at home reviewing their monthly bills with calm, ledger-grade clarity.
- **Shell:** Fixed Oxford navy navigation rail (`#13294B`) with warm cream active state (`#F6F4EF`) on desktop (clean top bar + bottom tabs on mobile) paired with a warm stone/cream canvas (`#F6F4EF`) and crisp white work surfaces (`#FFFFFF`).
- **Primary Accent:** Terracotta (`#C8643C` / `#B2522D`) for primary actions, focus rings, and active installment indicators.
- **State Colors:** Moss green (`#1E6B47`) for paid/completed, warm amber (`#9A5B13`) for pending, crimson (`#A62B2B`) for destructive actions and validation errors.

## Typography
- **Display & Headings:** `Bricolage Grotesque` (weights 500–700, `-0.02em` tracking, `text-wrap: balance`).
- **Body & UI:** `Manrope` (weights 400–700) with `font-variant-numeric: tabular-nums` on every CLP figure, installment ratio (`3/48`), and date.

## Signature Move
- **Installment Timeline & Finish Month:** Every installment debt displays its ratio (`3/48`), a compact progress bar, and its automatically computed estimated completion month (e.g., `Termina ago 2030`).
- **Monthly Payment Track:** The current month summary opens with a continuous Paid vs. Pending proportion bar anchored to exact CLP totals.
- **Rollover Preview:** Copying the previous month previews every item with explicit `3/48 → 4/48` progression badges and automatic exclusion of finished debts (`12/12 · Finalizada`).
