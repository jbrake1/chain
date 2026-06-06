# Common Ground — Feature Spec

All nine feature areas with the decisions made during planning baked in. Companion files: `data-model.md` (tables + RLS), `build-plan.md` (sequenced steps).

---

## 1. Foundation: auth, layout, profiles

- Supabase email auth. On signup, auto-create a `stewards` row linked to `auth.users`.
- **Profile page (v1, deliberately minimal):** a steward can edit their **display name** and **upload an avatar**. Nothing else. The avatar upload uses the shared Storage bucket pattern (same as task/equipment/grant attachments).
- **Role is admin-controlled** — a steward cannot change their own role from the profile page. Roles: `admin`, `steward`.
- Identity is visible everywhere (feed, comments, "seen by", grant owners, zone history), which is why even v1 has editable name + avatar.
- **Layout:** fixed **bottom navigation** on mobile with five items — Dashboard, Feed, Tasks, Map, Settings. Top header respects safe-area insets. Other screens reachable from Dashboard / a More menu.
- **Dashboard** reflects the cadence: Daily (≤5-min log per steward), Weekly (20-min triage sync), Monthly (land review).

## 2. Zones (load-bearing — build early)

- Zones are regions of the property, each with a name, description, color, and a **normalized polygon** (`[[x,y],…]`, values 0–1).
- **Editing zones is admin-only** (see Map, §5). Every change writes to `zone_history`.
- Zones are the shared filter key: tasks, equipment, and observations all carry `zone_id`. Selecting a zone anywhere reflects the same editable list.

## 3. Merged Feed (Daily Log + Live Feed)

One reverse-chronological stream backed by `feed_posts`. A composer toggle switches between:
- **Quick update:** photo / short note + hashtags + optional zone. One-tap from mobile.
- **Daily log:** structured — Date, Zone, Action(s), Issues Noted, Materials Used, Photos, Linked Tasks. ≤5 minutes to fill.

Hashtag chips: `#field-operations`, `#business-development`, `#land-zone`, `#equipment`, `#projects`, `#grants`, `#branding`, `#soil-health`, `#plants`, `#observations`. Filter the feed by hashtag, zone, and post type. Posts can link to tasks.

## 4. Tasks (heavy — its own build pass)

- **List / backlog** with filters (owner, zone, project, status, due date) for weekly triage.
- **Daily task calendar**, visible to everyone (all stewards have read access). Notifications/reminders for upcoming and overdue tasks (in-app center; email optional via Supabase).
- **Detail drawer** opens on tapping a task:
  - **Edit:** the task **creator** edits their own task via an "Edit" button inside the drawer. Each edit writes a row to `task_history`. *(Fully supported via the audit table.)*
  - **Edit history:** a section listing each change (field, old → new, editor, timestamp).
  - **View history:** track who viewed the task (`task_views`); show a "Seen by" list. (Lighter alternative if it feels heavy: an "acknowledge" action — flagged, builder's call with the owner.)
  - **Comments:** any steward can comment on any task; threaded oldest→newest with author + timestamp.
- **Document uploader** on new and existing tasks (photos + files → shared Storage bucket).

## 5. Interactive Map (fixed spatial scene)

A single aerial photo of the property treated as a bounded, zoomable scene — **no map tiles, no GPS, no lat/lng**. Full details in `build-plan.md` step 5; key points:

- **Render:** `react-zoom-pan-pinch` (pinch on touch, wheel + drag on desktop) wrapping the photo, with an **SVG overlay** for zones and pins. Panning is bounded — the photo cannot leave the viewport (soft edges at the property line). Host the photo in a public Supabase Storage bucket, compressed (~2000px progressive JPEG).
- **Coordinates normalized 0–1** (see CLAUDE.md). Same data renders at any size.
- **Zones** render as translucent polygons with a name chip and a **load badge** colored by open-task count (sage = calm, amber = busy). Tap selects.
- **Task pins (everyone):** a "Task here" control (FAB on mobile, toolbar button on desktop) enters placing mode; the next tap drops a pin and opens the new-task drawer pre-filled with the pin's coordinates and the **auto-detected zone** (point-in-polygon, ray-casting, on normalized coords). Pins outside all zones are allowed (`zone_id = null`) with a gentle note.
- **Zone detail is responsive:** mobile = draggable **bottom sheet** (peek ~200px ↔ expand ~85vh, Framer Motion snap); desktop = right **side panel** (~360px). Same content: header + Tasks/Equipment/Observations tabs filtered to that zone.
- **Motion:** subtle settle-zoom on load; center the selected zone above the sheet / beside the panel. Skip gyroscope tilt. Respect `prefers-reduced-motion`.
- **Admin editing only:** an "Edit zones" toggle (rendered for `admin` only) enables draw / reshape (drag vertices) / rename / recolor / archive. Stewards never see handles. Every change → `zone_history`; a "Zone history" view lists changes. *Placing a task pin is NOT editing — that's for everyone.*
- **Future door (don't build now):** an admin tapping 2–3 known points + their real coordinates would later enable GPS↔pixel conversion. Keep the data model from foreclosing it.

## 6. Business Development (rewritten pipeline)

Each entry: **Name, Funding Agency, Deadline, Amount Requested, Owner, Status, Key Requirements, Attachments (proposal + budget), Next Action Date.**

- **Status badge** (at-a-glance): Draft / Submitted / Approved / Rejected — e.g. 🟢 Submitted, 🟡 Draft, ✅ Approved, 🔴 Rejected.
- **Layered tagging:** broad Business Development category + sub-tags (`#grant-agri`, `#grant-research`, `#grant-infrastructure`, …) for filtering by funding type.
- **Kanban board:** columns = stages **Idea → Draft → Review → Submit → Decision**; drag cards between stages. Each card shows name, owner, status badge, and its **deadline on the card face** so no deadline is buried. `stage` and `status` are distinct fields (see CLAUDE.md).
- **Linked records:** each entry links to related Tasks, other Business Development items, and Equipment needs.
- Document uploader for proposal + budget.
- Venture categories supported as entries/tags: Honey, Collaborations, CSA, Farmers Market, Workshops, Memberships, Forest Bundles, Wood Goods, Retreats, Mushrooms & Herbs.

## 7. Equipment registry

Fields: Equipment, Type, Service Date, Repair History, Parts Needed, Notes, Zone, Photos. Document uploader on new + existing entries. Purpose: proactive maintenance of high-value assets.

## 8. Observations

Fields: Category (weather / animal sighting / harvest / repair / infrastructure / other), Description, Zone, Files, Photos. Used to analyze what failed, what thrived, soil changes, infrastructure performance.

## 9. SOP library

Searchable protocols (leak response, snow prep, propane, fallen trees, grafting & pruning, wildfire mitigation), each with Title, Steps, Responsible Party, Reference Docs.

---

## Cross-cutting

- **Document uploader pattern:** one reusable component → one shared Supabase Storage bucket, used by Tasks, Business Development, Equipment, and avatars.
- **Notifications:** in-app notification center for task due/overdue and @mentions in comments; email optional.
- **Mobile WebView requirements:** see CLAUDE.md "Hard rules."
