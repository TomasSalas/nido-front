# Design System — Nido ("Libreta de cuotas")

## Visual world
A couple's shared bill notebook: cool notebook paper, green-black ink, and a tally of
cuotas for every debt. Calm, legible, no decoration that does not carry information.

## Palette
| Role | Token | Hex |
| --- | --- | --- |
| Paper (page ground) | `stone-ground` | `#F2F4EF` |
| Sheet (lists, dialogs) | `stone-surface` | `#FFFFFF` |
| Ink (text, primary buttons, active nav) | `pine-900` / `stone-ink` | `#16211B` |
| Paid / positive (eucalipto) | `moss-700` | `#2E6B52` |
| Pending (mostaza) | `amber-500` fill, `amber-700` text | `#E0A82E` / `#8A5A00` |
| Links, focus, brand egg (ciruela) | `accent-500` | `#7B2D52` |
| Destructive | `crimson-700` | `#B42323` |

## Typography
- One family: **Schibsted Grotesk** (400–900). Hierarchy comes from weight and size.
- The month is the page title (`Diciembre` 800 + `2026` 400 muted).
- Money uses proportional lining figures (`.tabular-nums` is redefined in `index.css`):
  Schibsted's tabular figures give the CLP thousands separator a full digit width.

## Signature
- **Cuota tally:** every installment debt shows a bar filled to exactly
  current / total, with the exact `3 de 48` and the finish month in text.
  The same component is used everywhere (dashboard, ledger, login sample).
- **Monthly statement:** the dashboard opens with "Quedan libres $X de $Y que entran
  este mes" and one allocation bar (paid / to pay / free).

## Restraint
- Say each thing once: an amount, status or bar appears in one place per screen.
- Badges mark exceptions ("Con ahorros"), never the normal state. Paid is the filled check circle.
- No helper text that repeats the title or the label. Buttons name their action.
- One border level: no bordered box inside a card.
- Dialogs never stack: close one before opening the next.

## Apple style (trial, started in the ledger)
- Glass (`.nido-glass`, `.nido-glass-ink`) only on what floats: tab bar, menus, the add button. Content stays solid.
- System font (San Francisco on Apple devices); Schibsted Grotesk only for the wordmark.
- White grouped surfaces without outline, `1.25rem` corners; buttons and inputs `0.75rem`.
- Phones: dialogs are bottom sheets that close by dragging the header. `SegmentedControl` for filters.
- No glass at the top of the page: iPadOS blurs that area.

## Loading and icon
- Skeletons (`PageSkeletons.tsx`) copy the real layout: update them with the page. They appear after 150ms.
- The app frame shows at once while the session is restored; there is no separate splash.
- App icon: the wordmark's egg in its nest. `public/favicon.svg` is the source of every PNG.

## Layout & structure
- Summary: free money and its bar first, then pending payments and cuotas beside the categories (two columns from 48rem).
  Charts are ranked bars in one color per chart.
- Ledger: the whole row opens the expense; deleting lives in that form. On narrow screens each
  expense is one compact row, not a card.
- Top bar on paper (wordmark, text tabs with an ink underline); a floating rounded tab bar at the bottom on phones and tablets (touch). The top bar
  stays fixed and opaque on every device. The tab bar shrinks slightly on scroll down and grows back on scroll up.
- Left-aligned content, `max-w-6xl`.
- Radius by hierarchy: sheets `0.875rem`, inner boxes and inputs `0.5rem`, buttons, filters and the search field `rounded-md` (`0.375rem`). Only the floating tab bar, badges, toggles, the avatar and progress bars are fully round.
- No floating card shadows; sheets are separated from paper by a hairline. Only dialogs, menus and
  the floating tab bar lift.
- One orchestrated motion: the allocation bar grows on load. Everything else responds to user action only.

## Components (`src/shared/ui`)
`Button`, `Alert`, `Field` + `invalidProps`, `Input`, `Select`, `Textarea`, `Toggle`, `MoneyInput`, `Badge` / `CategoryBadge` / `YouBadge`,
`EmptyState`, `SkeletonRows`, `Pagination`, `PageHeader`, `Wordmark`.
Inputs use `.nido-input`; sheets use `.nido-card`.
