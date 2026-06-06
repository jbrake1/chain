# Common Ground — Build Plan

Work one numbered build at a time. Confirm each build's acceptance criteria before moving on. Rationale for the order: zones are a dependency for almost everything, the Feed is the fastest path to something usable, and Tasks is complex enough to deserve its own pass rather than being bundled into scaffolding.

---

## 0. Scaffold

- Vite + React + TypeScript; Tailwind + shadcn/ui; Framer Motion; `react-zoom-pan-pinch`.
- Supabase client wired from `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- Create the shared Storage bucket and a reusable `<FileUploader>` component.
- Base `Layout` with mobile bottom nav (Dashboard, Feed, Tasks, Map, Settings) and safe-area-aware header.
- `index.css` mobile rules: `user-select: none` on buttons/nav, `overscroll-behavior: none` on body, 44px min tap targets.
- Framer Motion route slide transitions; respect `prefers-reduced-motion`.

**Done when:** app boots, routes slide, bottom nav works on a narrow viewport, Supabase connects.

## 1. Auth + stewards + profile

- Email auth; auto-create `stewards` row on signup.
- Minimal profile page: edit display name + avatar upload (shared bucket). Role is read-only here.

**Done when:** a new user can sign up, lands with a profile row, and can set name + avatar; role is not self-editable.

## 2. Zones + admin editing + history

- `zones` + `zone_history` tables with RLS.
- Admin-only zone CRUD UI (can be a simple form list before the map's visual editor exists).

**Done when:** an admin can create/rename/recolor/archive a zone; each change appears in zone_history; stewards see zones read-only.

## 3. Merged Feed

- `feed_posts`; composer with Quick-update / Daily-log toggle; hashtag chips; photo upload.
- Filters by hashtag, zone, post type; link posts to tasks.

**Done when:** both post types post and render in one stream, filters work, photos upload.

## 4. Tasks (full pass)

> Full detail: `docs/build4-tasks.md`. Summary:

- `tasks`, `task_comments`, `task_history`, `task_views` with RLS.
- List + filters; calendar view (read-visible to all); detail drawer.
- Edit (creator) writing to task_history; edit-history section; comments (anyone); view history / "seen by".
- Notifications for due/overdue + comment mentions. Document uploader.

**Done when:** creator can edit with history logged; anyone can comment; views are tracked; calendar shows tasks by due date; uploads work.

## 5. Map (fixed spatial scene)

> Full detail: `docs/build5-map.md`. Summary:

- `react-zoom-pan-pinch` + SVG overlay over the aerial (from Storage). Bounded pan, min/max zoom, soft edges.
- Normalized 0–1 coords throughout. Zones as translucent polygons + load badges.
- "Task here" → placing mode → pin → new-task drawer pre-filled with coords + point-in-polygon zone.
- Existing pins render and open their task. Responsive zone detail: bottom sheet (mobile) / side panel (desktop).
- Subtle settle motion + center-selected-zone; respect reduced-motion.
- Admin "Edit zones" mode: draw / reshape / rename / recolor / archive → zone_history; Zone history view. (Pinning a task is open to everyone, not gated.)

**Done when:** all of `build5` acceptance criteria pass — bounded scene, zone select → filtered detail, tap-to-place with auto-zone, admin-only polygon editing logged to history, identical render on phone and desktop.

## 6. Business Development pipeline

- `business_dev` table; full field set; status badge; sub-tags; kanban (idea→draft→review→submit→decision) with drag.
- Deadline visible on each card; linked Tasks/Equipment/Biz-dev; proposal + budget upload.

**Done when:** entries create with all fields, cards drag between stages, badges + deadlines show on cards, links resolve, attachments upload.

## 7. Equipment, Observations, SOPs

- Three registries per spec, each with zone link + uploads where noted.

**Done when:** each supports create/read/edit with its fields and appears in the relevant zone's map detail panel.

## 8. Mobile WebView polish pass

- Verify all hard rules from CLAUDE.md across every screen: 44px targets, user-select, safe areas, overscroll, Select→Drawer on mobile, slide transitions, reduced-motion.

**Done when:** the app feels native in a mobile WebView with no desktop regressions.

## 9. Settings + account management

- Settings screen; Account Management section with a functional Delete Account button + confirmation dialog (shadcn `AlertDialog`).

**Done when:** a user can delete their own account through a confirmed flow.

---

## Verification habit

After each build, run the app on a narrow (≈380px) viewport and a desktop width. Check RLS by attempting a disallowed write as a non-owner / non-admin and confirming it fails.
