# Purchase Planner

Plan every purchase against one budget. Runs entirely in the browser — no backend, no account, no Save button.

```bash
npm install
npm run dev
```

Open the printed URL. `npm run build` produces a static `dist/` you can host anywhere; `npm run lint` type-checks without emitting.

---

## What it does

**One budget.** A single global figure in DZD, editable from the dashboard, the header or Settings. Every total recalculates the moment it changes.

**Purchases.** Emoji, title, category, price, priority, optional notes, purchased flag. Add them through the full dialog or the one-line quick-add bar, then duplicate, edit, reorder by dragging, or delete with a one-click undo.

**Categories.** Create, rename, re-icon and delete. Deleting a category that still holds purchases always asks first: move them somewhere else, or remove them too.

**Finding things.** Search by title or notes, filter by category, priority and purchased state, and sort by price, date, name, category or your own manual order. Switch between a flat list and collapsible category groups.

**Statistics.** Donut of spend by category, stacked purchased-against-planned bars, the five biggest line items, average purchase price, category table, and budget-consumed percentage.

**Everything persists.** Each change writes to Local Storage immediately and restores on refresh. Two tabs of the same plan stay in step. Export the whole plan as JSON and import it back — malformed files are repaired where possible and rejected with a plain-language message where not.

---

## Keyboard

| Key | Action |
| --- | --- |
| `N` | Add a purchase |
| `/` | Jump to search |
| `G` | Toggle grouping by category |
| `D` | Switch light and dark |
| `1` `2` `3` | Plan, Statistics, Settings |
| `?` | Shortcut list |
| `Enter` | Submit the open form |
| `Esc` | Close a dialog or menu |

Single keys are ignored while you're typing in a field or a dialog is focused.

---

## Design

Iris `#5B5BD6` leads, with jade, amber and rose carrying meaning rather than decoration: jade is always "already bought", rose is always "high priority or over budget". Plus Jakarta Sans handles the interface; JetBrains Mono sets every figure in tabular numerals so prices align down a column.

The signature element is the **ledger rail** on the dashboard — one stacked bar showing purchased and still-planned against a tick-marked track, with a marker where the budget sits. When a plan overruns, the marker stays visible inside the bar instead of the bar simply maxing out, so you can see how far past the line you are.

Light and dark are both first-class; the choice persists and a blocking script in `index.html` applies it before first paint so there's no flash. `prefers-reduced-motion` is respected throughout, including the confetti.

---

## Architecture

```
src/
├── types/index.ts              Domain types shared everywhere
├── lib/
│   ├── utils.ts                cn, uid, relative time, file download
│   ├── currency.ts             DZD formatting and parsing
│   ├── defaults.ts             Storage keys, emoji palette, chart tints, seed data
│   ├── storage.ts              Local Storage read/write, defensive load
│   ├── io.ts                   Export builder + import validation/repair
│   └── stats.ts                Budget summary, filtering, sorting, breakdowns
├── hooks/                      Toast, theme, shortcuts, confetti, media query
├── store/
│   ├── planner-reducer.ts      Every mutation, plus the activity log
│   └── planner-context.tsx     Provider, persistence, cross-tab sync
├── components/
│   ├── ui/                     shadcn-style primitives on Radix + cva
│   ├── layout/                 Shell, nav, theme toggle
│   ├── dashboard/              Ledger rail, stat cards, activity feed
│   ├── purchases/              Card, list, dialog, quick add, filters
│   ├── categories/             Manager and delete flow
│   ├── stats/                  Recharts wrappers and shared chart theme
│   └── settings/               Budget, data transfer, shortcuts
└── pages/                      Plan, Statistics, Settings
```

All state changes flow through `plannerReducer`, so persistence and the activity log are handled in one place rather than scattered across components. The reducer is pure and takes no dependency on React, which keeps it trivial to test.

`lib/io.ts` treats every imported file as hostile: unknown fields are dropped, missing ones get defaults, duplicate IDs are regenerated, and purchases pointing at a category that no longer exists are re-homed instead of vanishing.

The statistics page is behind `React.lazy`, so Recharts — the single heaviest dependency — never loads for someone who only uses the plan view.

---

## Stack

React 18 · TypeScript (strict, `noUnusedLocals`) · Vite 5 · TailwindCSS 3 · Radix UI · Framer Motion · Recharts · dnd-kit · Lucide · canvas-confetti

## Verification

`tsc -b` and `vite build` both pass clean with no chunk-size warnings. The app was additionally rendered under jsdom and driven through navigation, dialogs, toggling and persistence with zero console errors.
