# KICKOFF — paste this as your first message to Claude Code

Drop this whole `common-ground/` folder at your repo root, open a terminal in it, run `claude`, and paste the prompt below. `CLAUDE.md` loads automatically; the prompt just sets the method and the quality bar.

---

## The prompt

> You are building **Common Ground on Apple Hill**, a production farm-operations app for a real stewardship team. This is not a prototype or a demo — build it to a **professional, production-grade standard**.
>
> **Before writing any code,** read `CLAUDE.md` and everything it imports: `docs/spec.md`, `docs/data-model.md`, `docs/build-plan.md`, and `.claude/rules/frontend.md`. The detailed per-feature docs (`docs/build4-tasks.md`, `docs/build5-map.md`) should be read when you reach those builds. Treat the architecture decisions and hard rules in `CLAUDE.md` as settled — don't relitigate them.
>
> **Working method:**
> - Build **one numbered step at a time**, in order, from `docs/build-plan.md`. Start with Build 0 (scaffold).
> - At the end of each build, verify its **acceptance criteria** against a running app — at a narrow (~380px) viewport *and* desktop width — then **stop and summarize what you did and how you verified it, and wait for my review** before starting the next build. Do not barrel through all nine.
> - Commit after each build with a clear message. Don't bundle builds into one commit.
>
> **What "professional" means here (hold yourself to this):**
> - TypeScript in strict mode; generate and use typed Supabase client types from the schema.
> - Every screen has proper **loading, empty, and error states** — no blank flashes, no unhandled Supabase errors. Surface failures to the user clearly.
> - Fully **responsive** and verified at ~380px and desktop. The app must feel native in a mobile WebView without breaking desktop.
> - **Accessible:** WCAG AA contrast (use the verified pairings in `.claude/rules/frontend.md` — remember sage needs dark text), visible keyboard focus, semantic HTML, aria labels, 44px tap targets, and `prefers-reduced-motion` honored.
> - **One themed component system:** style shadcn/ui once via the brand tokens; no ad-hoc hex values, no off-brand fonts, no third font weight, no gradients. Sentence case throughout.
> - Clean, feature-organized folder structure; no dead code; no console errors or warnings.
>
> **Non-negotiables (from `CLAUDE.md`, restated so they don't slip):**
> - **RLS enabled on every table, default-deny.** After creating each table, verify by attempting a disallowed write as a non-owner / non-admin and confirming it fails.
> - **No secrets in code.** Supabase URL + anon key come from `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Never commit keys or PII.
> - **Coordinates are normalized 0–1**, never pixels (Map). **Edits are audited** via `task_history` / `zone_history`, never silent. **Stage and Status are distinct fields** in Business Development. **All uploads use the one shared Storage bucket pattern**, including avatars.
> - Brand and styling per `.claude/rules/frontend.md`: cream background, terracotta `#B0552F` as the single accent, olive/sage greens for environment and state, serif headings + humanist sans body. Restraint is the style — the aerial photo and natural textures carry the color, not the chrome.
>
> Begin with **Build 0 (scaffold)**. When the app boots, routes slide on a narrow viewport, and Supabase connects, stop and summarize so I can review before Build 1.

---

## Before you start
- Put your **Supabase URL + anon key** in `.env` (don't paste keys into chat).
- Upload the compressed farm aerial (`map.jpeg`, ~2000px progressive JPEG) to the Supabase `map-assets` bucket — Build 5 needs it.
- If you have the **exact licensed brand fonts** (the real serif + sans from Gossack), have them ready; otherwise the Fraunces / Hanken Grotesk stand-ins in `frontend.md` are used.
