# DESIGN.md — Mansi Patil Portfolio

Design spec derived from studying adityaaryan.in structure + editorial portfolio conventions.

---

## Layout

| Token | Value |
|---|---|
| Container max-width | `1080px` |
| Side gutter | `clamp(20px, 5vw, 48px)` |
| Section vertical padding | `clamp(80px, 12vw, 140px)` |
| Section label → heading gap | `28px` |
| Heading → first content | `48–56px` |
| Card grid gap | `20px` |

## Type Scale

| Element | Size | Weight | Family | Tracking |
|---|---|---|---|---|
| Section number label | `11px` | 500 | Mono | `0.12em` |
| Section heading | `clamp(1.75rem, 3.5vw, 2.75rem)` | 600 | Display (Inter) | `-0.025em` |
| Body / bullets | `15px` | 400 | Inter | `0` |
| Stat numbers | `clamp(2.25rem, 4.5vw, 3.25rem)` | 700 | Display | `-0.04em` |
| Stat label ("measured outcome") | `10px` | 500 | Mono | `0.1em`, uppercase |
| Nav links | `13px` | 450 | Body | `0` |
| Project card title | `18–20px` | 600 | Body | `-0.01em` |
| Tech tags | `11px` | 500 | Mono | `0.02em` |
| Principle card heading | `16px` | 600 | Body | `0` |

Fonts:
- **Body**: Inter (clean sans)
- **Display headings**: Inter at heavier weight
- **Labels / meta / tags**: JetBrains Mono (characterful mono)

## Colors

### Light mode (default)
| Token | Value | Usage |
|---|---|---|
| `--bg` | `#ececea` | Page background — warm off-white |
| `--surface` | `#ffffff` | Cards, nav, inputs |
| `--surface-2` | `#f5f5f3` | Hover states, alt backgrounds |
| `--text` | `#1a1a1a` | Primary text |
| `--text-secondary` | `#4b5563` | Body copy, descriptions |
| `--text-muted` | `#9ca3af` | Labels, meta, timestamps |
| `--accent` | `#6366f1` | Muted indigo — links, focus rings, active states |
| `--border` | `rgba(0,0,0,0.08)` | Card borders, dividers |

### Dark mode
| Token | Value |
|---|---|
| `--bg` | `#0a0a0c` |
| `--surface` | `#161619` |
| `--text` | `#f0f0f0` |
| `--text-secondary` | `#a1a1aa` |
| `--text-muted` | `#52525b` |
| `--accent` | `#818cf8` |
| `--border` | `rgba(255,255,255,0.07)` |

## Section Structure (matches adityaaryan.in order)

```
0. Header (fixed nav)
1. Hero — name, role, one-liner, live clocks, project index, 4 stats
2. Selected Work — numbered stacked cards, scroll-to-deal
3. How I approach a problem — 6 principle cards + progress dots
4. Experience — timeline, duration bars, compact/detailed toggle
5. Education — 3 degrees with honors
6. Capabilities — grouped skill columns
7. Off the clock — hobby cards + music widget
8. Contact — email copy, form, socials
9. Footer — links, feedback modal, ©
```

## Motion Rules

| Trigger | Animation | Duration / Easing |
|---|---|---|
| Page load | Nav slides down, hero fades up staggered | `0.6–0.8s`, `[0.22, 1, 0.36, 1]` (ease-out-expo) |
| Scroll into view | Sections fade up 32px | `0.7s`, same easing, `once: true` |
| Project cards | Stacked, scroll-driven "dealing" — sticky cards that peel off as you scroll | Scroll-linked, no duration |
| Stat numbers | Count up on enter | `2s`, ease-out-quart |
| Duration bars | Width animates on enter | `1s`, ease-out |
| Card hover | `translateY(-3px)`, border brightens, subtle shadow | `0.3s ease` |
| Theme toggle | Background/color transitions | `0.5s ease` |
| `prefers-reduced-motion` | All animations disabled, `scroll-behavior: auto` |

### Card Dealing Effect (key interaction)
- Project cards are stacked with `position: sticky; top: <offset>` inside a tall scroll container
- Each card has increasing `top` offset (e.g., 100px, 120px, 140px...)
- As user scrolls, cards "peel" into view one by one
- Container height = `n * cardHeight + viewport` to give scroll room
- Cards slightly scale down / reduce opacity as they stack behind

## Nav
- Fixed, 56px height
- Blur backdrop (`blur(16px) saturate(180%)`)
- Left: "Mansi Patil" (mono, 13px)
- Center/right: Work, Experience, About (13px links)
- Far right: theme toggle, sound toggle, ⌘K hint, Résumé button

## Cards
- Border radius: `16px`
- Border: `1px solid var(--border)`
- Background: `var(--surface)`
- Padding: `28–32px`
- Hover: `translateY(-3px)`, border-color brightens, `box-shadow: 0 8px 32px -8px rgba(0,0,0,0.08)`

## Responsive
- Mobile: single column, reduced type scale (clamp handles it)
- Nav: hamburger or simplified on mobile
- Project cards: full width, no stacking effect on mobile (vertical scroll)
- Stats: 2×2 grid on mobile

## Accessibility
- Skip-to-content link (visible on focus)
- All interactive elements have focus-visible outlines
- aria-labels on icon-only buttons
- Color contrast ratios ≥ 4.5:1
- `prefers-reduced-motion` respected
