# Frontend & Styling Conventions

Brand: **Common Ground — Apple Hill Farm Ops** (identity by Gossack Creative). These rules translate the brand kit into code. Apply them to every screen and component. Aesthetic in one line: *warm, earthy, editorial — restrained, with the photography and natural textures carrying the color, not the UI chrome.*

---

## Typography

Two typefaces, nothing else.

- **Headings / display → a bookish old-style serif.** Closest free match to the brand kit is **Fraunces** (variable, Google Fonts). If Gossack supplied the exact licensed serif, use that instead — Fraunces is the stand-in.
- **Body / UI → a clean humanist sans.** Closest free match is **Hanken Grotesk** (Google Fonts); acceptable alternative: Mukta. Replace with the licensed sans if specified.

Rules:
- Weights are limited: serif at 500/600 for headings; sans at 400 (body) and 500 (labels, buttons, emphasis). Don't introduce a third weight.
- **Sentence case everywhere** — no ALL-CAPS UI except the small "GOSSACK CREATIVE"-style credit and section eyebrows if used (tracked, 11px).
- The wordmark "Common Ground" uses the serif in `--bark-olive`.
- Body text size ≥ 16px on mobile (prevents iOS zoom-on-focus). Generous line-height (1.5 body, 1.2 headings).

```css
/* index.css */
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Hanken+Grotesk:wght@400;500;600&display=swap');
:root { --font-serif: 'Fraunces', Georgia, serif; --font-sans: 'Hanken Grotesk', system-ui, sans-serif; }
```
Tailwind: `fontFamily: { serif: 'var(--font-serif)', sans: 'var(--font-sans)' }`. Default body is `font-sans`; headings get `font-serif`.

---

## Color

Authoritative palette from the brand kit. Define as CSS variables (hex) and map shadcn's semantic tokens to them.

| Token | Hex | HSL (for shadcn) | Role |
|---|---|---|---|
| `--cream` | `#FFFEF8` | `51 100% 99%` | app background |
| `--card` | `#FFFFFF` | `0 0% 100%` | cards / sheets / panels |
| `--ink` | `#1C1813` | `33 19% 9%` | primary text (warm near-black) |
| `--greige` | `#D8D3BE` | `48 25% 80%` | borders, dividers, muted surfaces |
| `--olive` | `#72693F` | `49 29% 35%` | muted / secondary text |
| `--bark-olive` | `#5A471C` | `42 53% 23%` | strong text, wordmark, headings accent |
| `--terracotta` | `#B0552F` | `18 58% 44%` | **primary action / accent / links** |
| `--terracotta-deep` | `#934324` | `17 61% 36%` | primary hover / pressed |
| `--sage` | `#A6A269` | `56 26% 53%` | secondary, calm/on-track state, zone fills |
| `--sage-light` | `#CECB7F` | `58 45% 65%` | tags, subtle highlights |
| `--overdue` | `#A33A28` | `9 61% 40%` | destructive / overdue / error |
| `--bark` | `#4A3522` | `28 37% 21%` | dark surfaces (map chrome) |

**shadcn mapping:** `background→cream`, `foreground→ink`, `card→card`, `primary→terracotta` (`primary-foreground→cream`), `secondary→sage` (`secondary-foreground→ink`), `muted→greige`, `muted-foreground→olive`, `accent→sage-light` (`accent-foreground→bark-olive`), `border→greige`, `input→greige`, `destructive→overdue`, `ring→terracotta`.
> Current shadcn/Tailwind v4 can take hex directly. If your setup uses legacy `hsl(var(--x))`, use the HSL triplets above (channel values, no `hsl()`).

### Contrast rules (verified — do not violate)
- Body text `--ink` on `--cream` = 17.5:1. Muted `--olive` on cream = 5.5:1. Both fine.
- Primary button: white/cream text on `--terracotta` = 5.0:1 ✓ (hover `--terracotta-deep` = 6.8:1).
- **`--sage` is light: it needs DARK text** (`--ink`/`--bark-olive`), never white (white on sage = 2.6:1, fails). Same for `--sage-light`.
- `--terracotta` as link/accent text on cream = 5.0:1 ✓.

### Where color goes
- Surfaces stay neutral (cream / white / greige). **Color is reserved for meaning** — one warm accent (terracotta) for primary actions and selection, greens for environment/state, never decorative color blocking.
- **No gradients.** The only "texture" allowed on backgrounds is a faint paper grain (see below), never a color gradient.
- Active nav item, links, primary buttons, selected map zone outline → terracotta. Everything else is neutral until it means something.

---

## State & badge colors

- **On-track / calm / success:** `--sage` background + `--ink` text.
- **Attention / due-soon / busy:** `--terracotta`.
- **Overdue / error:** `--overdue`.
- **Business Development status badges:** Draft = greige + ink; Submitted = sage + ink; Approved = a deep green derived from olive (or sage) + cream; Rejected = overdue. Keep them one-line and quiet.
- **Map zone load badge:** calm = `--sage` + dark text; busy = `--terracotta` + cream text. (This supersedes the earlier "amber" idea — busy is terracotta, on brand.)

---

## Components

- **Radius:** soft, not sharp, not pill. `--radius: 12px` for cards/inputs/buttons; sheets and panels 16–20px on their leading edge; pills (chips, badges) fully rounded.
- **Shadows:** very soft and warm-tinted, low opacity — e.g. `0 1px 2px rgba(28,24,19,.06), 0 4px 16px rgba(28,24,19,.06)`. Avoid hard or bluish shadows. Elevation comes from soft shadow + a 1px `--greige` border, not heavy drop shadows.
- **Borders:** `1px solid --greige` for cards, inputs, dividers.
- **Buttons:** primary = terracotta fill + cream text; secondary = outline (greige border, ink text) or sage; ghost for tertiary. All ≥ 44px tall on mobile (see CLAUDE.md hard rules).
- **Inputs / Select:** greige border, cream/white fill, terracotta focus ring. On mobile, Select renders as the Drawer/Bottom Sheet (CLAUDE.md rule).
- **Spacing:** generous and calm — prefer more whitespace over dense layouts; this is part of the "editorial" feel.

---

## Imagery, texture & logo

The brand leans on natural materials — use them as *accents*, never behind text.

- **Paper grain:** a very faint cream paper texture is acceptable as the app background; keep it subtle enough that text stays crisp.
- **Material textures** (rust/terracotta fabric, dark wood bark) and **pressed-botanical** imagery: use sparingly for headers, empty states, login/splash, section dividers — decorative, low-stakes surfaces only. Never as a backdrop for body copy or forms.
- **Logo:** the cream peony mark on torn-paper. Use on login, the app header, and the splash. Don't recolor it.
- **The farm aerial** (`map.jpeg`) is the production map asset — compress to ~2000px progressive JPEG and store in the Supabase `map-assets` bucket. It is the one place rich photographic color lives full-bleed.

---

## Visual principles (the "why")

1. **Restraint is the style.** Near-monochrome UI; the photo and botanical textures carry warmth. If a screen looks colorful, pull color back until only the meaningful bits (a terracotta action, a sage "on-track") remain.
2. **Two typefaces, two-or-three weights, sentence case.** Serif headings + humanist sans body is the whole system.
3. **Soft, organic, calm** — rounded-but-not-bubbly corners, soft warm shadows, generous space. Matches the joy-based, non-militaristic tone of the product.
4. **Accessibility is non-negotiable:** honor the contrast rules above, respect `prefers-reduced-motion`, and keep 44px tap targets (CLAUDE.md).
