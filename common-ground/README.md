# Common Ground on Apple Hill

A shared "farm brain" for a multi-person land-stewardship operation — the single source of truth for who is caring for the land, what they're doing, and when. Joy-based, non-militaristic, blameless.

This repo is the **build specification and starting point**. The app is built with Claude Code following the docs below.

## Getting started

1. Drop this folder at your repo root.
2. Add your Supabase credentials to `.env` (see prerequisites in `KICKOFF.md`):
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Open a terminal here, run `claude`, and paste the prompt from **`KICKOFF.md`**.
4. Claude Code reads `CLAUDE.md` automatically and builds one numbered step at a time, pausing for review between builds.

## What's in here

| File | Purpose |
|---|---|
| `CLAUDE.md` | Auto-loaded project context + non-negotiable rules. Start here. |
| `KICKOFF.md` | The paste-ready first prompt for Claude Code, with the quality bar. |
| `.claude/rules/frontend.md` | Brand system → code: color tokens, fonts, contrast rules, components. |
| `docs/spec.md` | All nine feature areas. |
| `docs/data-model.md` | Supabase schema + RLS guidance. |
| `docs/build-plan.md` | Sequenced builds (0–9) with acceptance criteria. |
| `docs/build4-tasks.md` | Detailed Tasks spec. |
| `docs/build5-map.md` | Detailed Map spec. |
| `landing/index.html` | Public landing page (two paths: join an operation / build your own). |

## Stack

React + Vite + TypeScript · Tailwind + shadcn/ui · Framer Motion · Supabase (auth, Postgres, Storage) · `react-zoom-pan-pinch` for the map.

## The landing page

`landing/index.html` is a standalone, brand-built marketing page with two calls to action — **Join an operation** and **Build your own operation**. Open it directly in a browser to preview. Its CTA buttons carry `data-flow="join"` / `data-flow="create"`; wire these to the sign-up flow (which path a new user enters) once auth exists in Build 1.

## Brand

Identity by Gossack Creative. Cream background, terracotta `#B0552F` as the single accent, olive/sage greens for environment and state, serif headings + humanist sans body. Restraint is the style — the aerial photography and natural textures carry the color. Full tokens in `.claude/rules/frontend.md`. If you hold the licensed brand fonts, swap them in for the Fraunces / Hanken Grotesk stand-ins.

## A note on secrets

Never commit `.env` or any keys. RLS is enabled on every table (default-deny); the build verifies it by attempting disallowed writes.
