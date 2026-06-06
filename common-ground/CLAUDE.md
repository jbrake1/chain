# CLAUDE.md — Common Ground on Apple Hill

Land-operations command center for a multi-person farm stewardship org. Single source of truth for who is caring for the land, what they're doing, and when. Tone of the product: joy-based, non-militaristic, blameless.

This project is being built fresh (migrating off Base44). If a Lovable-generated codebase already exists in this repo, adapt to it rather than scaffolding from zero.

## Stack

- React + Vite + TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion (route transitions, bottom-sheet drag)
- Supabase — Auth, Postgres, Storage
- `react-zoom-pan-pinch` for the Map canvas

## Commands

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run lint` — lint
- Confirm exact scripts against `package.json` before relying on them.

## Detailed docs (read these)

@docs/spec.md
@docs/data-model.md
@docs/build-plan.md
@.claude/rules/frontend.md

## Architecture decisions (do not relitigate)

- **Zones are the load-bearing dependency.** Tasks, equipment, observations, and the map all reference `zone_id`. Build zones early and treat the zone list as the single source of truth. Don't duplicate zone definitions.
- **Map coordinates are normalized 0–1**, never pixels. A zone polygon is an array of `[x, y]` with each value in `[0,1]`; a task pin is `{ x, y }` in `[0,1]`. This is why the map renders identically on phone and desktop. Convert to pixels only at render time.
- **Edits are audited, never silent.** Task edits write to `task_history`; zone edits write to `zone_history` (field, old → new, editor, timestamp).
- **Feed is merged.** Daily Log and Live Feed are one `feed_posts` stream with a `post_type` toggle, not two features.
- **Business Development has two distinct fields:** `stage` (kanban column: idea→draft→review→submit→decision) and `status` (badge: draft/submitted/approved/rejected). Do not merge them.
- **All file uploads use one shared Supabase Storage bucket pattern** — task/equipment/grant attachments AND profile avatars. One bucket convention, one set of storage rules.

## Hard rules (enforce on every change)

- Enable **RLS on every table**, default-deny. Stewards read broadly; writes are scoped (see data-model.md). Only `role = admin` can edit zone polygons, assign roles, and there's a per-user account delete.
- **Mobile / WebView requirements**, applied everywhere, without breaking desktop:
  - Min **44px tap height** on all buttons / nav / interactive controls.
  - `user-select: none` on buttons and nav items (in `index.css`).
  - Top header respects `env(safe-area-inset-*)`.
  - `overscroll-behavior: none` on `body`; scrolling/bounce only inside main content areas.
  - On mobile, shadcn `Select` renders as the Drawer / Bottom Sheet, not a dropdown.
  - Route changes use a Framer Motion slide transition.
  - Respect `prefers-reduced-motion` — decorative motion (map settle/parallax) must be skippable.
- **No secrets in code.** Supabase URL and anon key come from `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Never commit service-role keys or PII.
- **Visual style:** brand by Gossack Creative. Serif headings (Fraunces or licensed serif) + humanist sans body (Hanken Grotesk); two-to-three weights; sentence case. Earthy palette — cream background, terracotta `#B0552F` as the one accent, olive/sage greens for environment + state, warm near-black text. Restraint is the style: the aerial photo and natural textures carry the color, not the chrome. No gradients. Full tokens, contrast rules, and component conventions in `.claude/rules/frontend.md`.

## Build order

Foundation first, then Tasks as its own pass, then the rest. Full sequence with acceptance criteria is in @docs/build-plan.md. Work one numbered build at a time; confirm its acceptance criteria before moving on.
