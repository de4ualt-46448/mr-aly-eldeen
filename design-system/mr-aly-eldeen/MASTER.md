# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Mr. Aly Eldeen
**Category:** Learning Platform — Math education (grades 1–3 preparatory)
**Platform:** Web (React + Vite + Tailwind)
**Direction:** Dark theme, RTL Arabic (`dir="rtl"`, `lang="ar"`), blue brand palette

---

## Global Rules

### Color Palette (blue)

| Role | Hex | CSS Variable | Tailwind key |
|------|-----|--------------|--------------|
| Primary (brand) | `#3B82F6` | `--primary` | `primary` |
| On Primary | `#111827` | `--primary-foreground` | `primary-foreground` |
| Background | `#111923` | `--background` | `background` |
| Surface (cards) | `#202C39` | `--surface` | `surface` |
| Text (body) | `#E9EDF2` | `--text` / `--foreground` | `text` / `foreground` |
| Muted (secondary text) | `#94A3B8` | `--muted-foreground` | `muted` / `muted-foreground` |
| Border | `#2D3A4D` | `--border` / `--input` | `border` / `input` |
| Destructive | `#DC2626` | `--destructive` | `destructive` |
| On Destructive | `#E9EDF2` | `--destructive-foreground` | `destructive-foreground` |
| Ring (focus) | `#3B82F6` | `--ring` | `ring` |

**Color Notes:** Blue brand palette; dark background/surface. Amber/gold is NOT a brand color — do not use `#C3A46B`/`amber-*` as brand accent (kept only for neutral status metadata where already present). No purple (#7C3AED) — that direction was rejected.

### Typography

- **Heading font:** Geist Variable (via `@fontsource-variable/geist`)
- **Body font:** Noto Sans Arabic + Segoe UI Arabic (fallback: system-ui sans)
- **Mood:** dark, scholarly, educational, RTL-first, high legibility
- **Line height:** 1.5 body; headings tight
- **Body measure:** 65–75ch; headings max 6rem

### Spacing

Standard shadcn/Tailwind scale (4px base): xs 4px, sm 8px, md 16px, lg 24px, xl 32px, 2xl 48px, 3xl 64px. Tight groups, generous separation; more space above a heading than below it.

### Radius

`--radius: 0.625rem` (10px) applied to cards, buttons, inputs.

### Focus states

Every interactive element shows a visible `focus-visible` ring (`focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`). Never remove focus rings.

---

## Component Specs

### Buttons (shadcn `Button`)
- Default: `bg-primary text-primary-foreground`, hover `bg-primary/80`, visible focus ring.
- Outline/Ghost/Gestructive variants per shadcn `buttonVariants`. All variants keep focus-visible ring.
- Touch target ≥ 44×44px.

### Inputs (shadcn `Input`)
- `border border-input bg-background`, focus `ring-2 ring-ring ring-offset-2`, visible labels via `Label`.
- Error state uses `destructive` border/ring.

### Cards
- `border border-border bg-surface rounded-xl`, no nested cards, no one-sided borders.

---

## Style Guidelines

**Style:** Scholarly dark learning platform, RTL Arabic.

**Keywords:** education, math, school, RTL, Arabic, dark mode, accessible.

### Anti-Patterns (Do NOT Use)

- ❌ **Emojis as icons** — use Lucide SVG icons only.
- ❌ **Eyebrow/kicker labels above headings** — the heading carries its own weight.
- ❌ **Gradient text** — emphasis from weight or size only.
- ❌ **Same-size icon+heading+text cards as page structure** — cards are not the lazy container.
- ❌ **Hero-metric template** (big number + small label + supporting stats + accent) unless the metric carries real info.
- ❌ **Section numbers (01/02/03)** unless the sequence carries needed information.
- ❌ **Low contrast < 4.5:1** body text; < 3:1 large text — including hover states.
- ❌ **Missing focus states** — visible focus ring required.
- ❌ **Hard-coded colors / raw hex in components** — use semantic theme tokens (`primary`, `text`, `muted`, `border`, `destructive`).
- ❌ **Italic styling on Arabic text** — Arabic is not set in italics.
- ❌ **Untranslated English in Arabic UI** — copy is the product's own language (Arabic).

### RTL notes

- `html[dir="rtl"]`, `lang="ar"`. Mirror icons with `rtl:rotate-180` where the icon direction is meaningful.
- Text is right-aligned (`text-right`) in RTL; nav and drawer mirror correctly.

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (Lucide SVG only)
- [ ] All icons from one consistent set (Lucide)
- [ ] `cursor-pointer`/interactive styling on all clickable elements
- [ ] Hover states with smooth transitions (150–300ms)
- [ ] Text contrast ≥ 4.5:1 body, ≥ 3:1 large — including hover/focus states
- [ ] Visible focus states for keyboard navigation (`focus-visible:ring-ring`)
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbar
- [ ] No horizontal scroll on mobile
- [ ] `dir="rtl" lang="ar"` on `<html>`; Arabic copy, no untranslated English
- [ ] Build passes: `npm run build` (tsc && vite build)
