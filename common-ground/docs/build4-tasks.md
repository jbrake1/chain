# Build 4 — Tasks (detailed)

The heaviest feature area, given its own pass. Tasks are the backlog for projects and processes; everyone logs, comments, and triages them. Read `data-model.md` for the table definitions referenced here (`tasks`, `task_comments`, `task_history`, `task_views`). Styling follows `.claude/rules/frontend.md`.

---

## 1. Goal

A task is created by anyone, optionally assigned to an owner, optionally located on the map and in a zone, and moves through `todo → in_progress → done`. The creator can edit it; anyone can comment on it; the system records who edited it and who has seen it. A shared calendar shows everything by due date.

---

## 2. Task list / backlog

- Default view: open tasks (`status != done`), sorted by due date ascending, overdue pinned to top.
- **Filters:** owner, zone, project, status, priority, due-date range. Filters combine.
- **Grouping toggle:** by zone, by owner, or by project (for weekly triage).
- Each row shows: title, owner avatar, zone chip, due date (with overdue treatment), status, a comment-count icon, and a small attachment/photo indicator if present.
- Tapping a row opens the detail drawer (§4). A persistent "New task" affordance (FAB on mobile, button on desktop) opens the create flow (§8).

## 3. Daily task calendar (visible to everyone)

- All stewards have **read access** to the full calendar — it is shared, not per-person.
- Views: month, week, and an agenda/list view (default on mobile). Switcher in the header.
- Tasks render on their `due_date`; overdue tasks surface in a clearly marked "Overdue" group at the top of agenda view.
- Tapping a day shows that day's tasks; tapping a task opens the detail drawer.
- Optional later: filter the calendar by owner/zone using the same filter set as the list.

## 4. Task detail drawer (responsive)

Same content, two presentations (mirror the Map's pattern):
- **Mobile (< 768px):** draggable **bottom sheet** (peek → expand, Framer Motion snap).
- **Desktop (≥ 768px):** right **side panel** (~420px), slides in.

Sections, top to bottom:
1. **Header:** title, status pill, priority indicator, owner avatar, zone chip. For the creator (or an admin), an **"Edit"** button (§5).
2. **Details:** description, project, due date, materials/notes, zone, and — if placed — a "View on map" link to its pin (see `build5-map.md`).
3. **Attachments:** photos + files via the shared uploader (§ cross-cutting). Add/remove on existing tasks too.
4. **Comments** (§6).
5. **Activity:** **Edit history** (§5) and **Seen by** (§7), collapsible.

## 5. Editing & edit history

- **Who can edit:** the task **creator** edits their own task via the "Edit" button in the drawer. Admins may also edit. No one else can change task fields (they can still comment).
- **Mechanism:** on save, diff the changed fields and write **one `task_history` row per changed field** (`field_changed`, `old_value`, `new_value`, `editor_id`, `changed_at`). Never mutate a task without logging.
- **Tracked fields:** title, description, owner, due_date, project, status, priority, zone, map position. (Attachments and comments are their own logs/records, not task_history.)
- **Display:** the Activity section lists changes newest-first, in plain language — e.g. "Dana changed due date from Apr 15 to Apr 22 · 2 days ago." This is fully supported; it's just reading the audit table.

## 6. Comments (open to everyone)

- **Any steward can comment on any task** — their own and others'. Threaded list, oldest → newest, each with author avatar, name, body, timestamp.
- Author can edit/delete their own comment; others cannot.
- **@mentions:** typing `@` suggests stewards; a mention notifies that person (§10).
- Comments are conversational and blameless in tone — keep the UI light (no heavy borders; just avatar + text + quiet timestamp).

## 7. View history / "Seen by"

- On opening a task's detail, upsert a `task_views` row for the current viewer (dedupe per viewer; update `viewed_at` to the latest open rather than inserting duplicates).
- The **Seen by** list shows steward avatars with their last-viewed time.
- **Design note / open call:** on a small team where everyone sees everything, a full "seen by" log can feel surveillance-y and the table grows. A lighter alternative is a single **"Acknowledge"** action (owner taps to confirm they've registered the task), surfacing "Acknowledged by Dana" instead of a view log. Build "Seen by" as specified, but if it feels heavy in use, the acknowledge variant is the fallback — confirm the preference with the team before over-investing.

## 8. Creating tasks

Three entry points, all opening the same create form:
- **Quick add** from the list/calendar (FAB / button).
- **From the map** ("Task here" → pin → form pre-filled with coordinates + auto-detected zone; see `build5-map.md`).
- **From a feed post** (link a new or existing task; populates `linked_task_ids` on the post).
- Required: title. Optional: owner, due_date, zone, project, priority, description, attachments, map pin. Creator is set to the current user.

## 9. Notifications

- In-app **notification center** with an unread badge on the bottom nav.
- Triggers: task assigned to you, due-soon and overdue on tasks you own or created, and @mentions in comments.
- Email is optional (via Supabase) — off by default; don't block on it.

## 10. Styling (per frontend.md)

- **Status:** `todo` = greige chip + ink text; `in_progress` = sage chip + ink text; `done` = olive/sage (muted, with a check). **Overdue** = `--overdue` on the due date, regardless of status.
- **Priority:** a small dot or label — high uses `--terracotta`, normal is neutral. Don't over-color.
- Drawer/sheet surfaces are `--card` with `--greige` borders and soft warm shadows; primary actions (Edit save, New task) use `--terracotta`.
- 44px min tap targets; Select renders as Drawer on mobile; respect reduced-motion on the sheet animation.

## 11. Permissions summary

| Action | Who |
|---|---|
| View task & calendar | all stewards |
| Create task | all stewards |
| Edit task fields | creator + admin |
| Comment | all stewards |
| Edit/delete a comment | its author |
| Record a view / acknowledge | the viewer (self) |

---

## 12. Acceptance criteria

1. List filters and grouping work; overdue tasks surface clearly.
2. Shared calendar shows all tasks by due date, in month/week/agenda, readable by every steward.
3. Tapping a task opens the responsive drawer (bottom sheet mobile / side panel desktop).
4. Only the creator (or admin) sees and can use Edit; each save logs per-field rows to `task_history`; the Activity section reads them back in plain language.
5. Any steward can comment on any task; authors can edit/delete their own; @mentions notify.
6. Opening a task records a deduped view; "Seen by" lists viewers with last-viewed times.
7. Tasks can be created from quick-add, the map (with auto-zone), and a feed post.
8. Notifications fire for assignment, due/overdue, and mentions.
9. All of the above respects the mobile WebView hard rules and the brand styling.
