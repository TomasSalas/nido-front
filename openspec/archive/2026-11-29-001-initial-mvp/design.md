# Design: 001-initial-mvp

## Visual System (`DESIGN.md`)
- **Palette:** Oxford Navy (`#13294B`), Warm Cream (`#F6F4EF`), Crisp White surfaces (`#FFFFFF`), Cobalt accent (`#1D4ED8`), Moss Green paid state (`#1E6B47`), Warm Amber pending state (`#9A5B13`).
- **Typography:** `Bricolage Grotesque` for headings + `Manrope` with `tabular-nums` for all CLP figures and installment ratios.
- **Tailwind CSS v4:** All theme tokens defined in `@theme` in `src/index.css` and consumed via canonical utilities (`bg-pine-900`, `text-stone-ink`, `has-checked:*`).

## Web Platform Standards (`modern-web-guidance`)
- Native modal `<dialog>` (`showModal()`) with `overscroll-behavior: contain` on `:modal` and `overflow: hidden; overscroll-behavior: contain` on `::backdrop`.
- Responsive & sortable semantic `<table>` using `@container (width < 720px)` stacked cards, `<button type="button">` inside sortable `<th scope="col">`, `aria-sort` only on the active column, and `Intl.Collator('es-CL')`.
- Optimistic state updates in Zustand (`expenses.store.ts`) for paid toggles to preserve scroll position.
