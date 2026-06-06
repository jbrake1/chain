# Common Ground — Data Model (Supabase)

Postgres on Supabase. Every table has `id uuid primary key default gen_random_uuid()`, `created_at timestamptz default now()`, `created_by uuid` (fk → stewards), and `updated_at timestamptz` unless noted. **Enable RLS on every table, default-deny**, then add the policies described per table.

---

### stewards
Linked to `auth.users`.
- `name text`, `email text`, `avatar_url text`, `role text check (role in ('admin','steward')) default 'steward'`
- RLS: all authenticated users can `select`. A steward can `update` only their own `name`/`avatar_url`. `role` is updatable only by `admin`.

### zones
- `name text`, `description text`, `color text`
- `polygon jsonb` — array of normalized `[x,y]` points, each value in `[0,1]`
- `is_active boolean default true`
- RLS: all can `select`. `insert/update/delete` only where `role = 'admin'`.

### zone_history (audit)
- `zone_id uuid` (fk), `editor_id uuid` (fk → stewards)
- `action text check (action in ('create','rename','recolor','reshape','archive'))`
- `field_changed text`, `old_value text`, `new_value text`, `changed_at timestamptz default now()`
- RLS: all can `select`. `insert` only by `admin`. No update/delete.

### feed_posts
- `author_id uuid` (fk), `post_type text check (post_type in ('daily_log','update'))`
- `zone_id uuid` (fk, nullable), `body text`, `hashtags text[]`, `photo_urls text[]`
- `action_summary text`, `issues_noted text`, `materials_used text` (used when daily_log)
- `linked_task_ids uuid[]`
- RLS: all can `select`. Author can `insert/update/delete` own posts.

### tasks
- `title text`, `description text`, `creator_id uuid` (fk), `owner_id uuid` (fk — assignee)
- `zone_id uuid` (fk, nullable), `due_date date`, `project text`
- `status text check (status in ('todo','in_progress','done')) default 'todo'`, `priority text`
- `notes text`, `photo_urls text[]`, `attachment_urls text[]`
- `map_x float`, `map_y float` (nullable — normalized pin position)
- RLS: all can `select`. `insert` by any steward. `update/delete` only by `creator_id` (admins may also update). Every update must also insert into `task_history`.

### task_history (audit)
- `task_id uuid` (fk), `editor_id uuid` (fk)
- `field_changed text`, `old_value text`, `new_value text`, `changed_at timestamptz default now()`
- RLS: all can `select`; `insert` by any steward editing a task they're allowed to edit; no update/delete.

### task_comments
- `task_id uuid` (fk), `author_id uuid` (fk), `body text`
- RLS: all can `select` and `insert`. Author can `update/delete` own comment.

### task_views (view history)
- `task_id uuid` (fk), `viewer_id uuid` (fk), `viewed_at timestamptz default now()`
- RLS: all can `select`; `insert` own view. Consider unique (task_id, viewer_id) with last-viewed update to avoid bloat.

### equipment
- `name text`, `type text`, `service_date date`, `repair_history text`, `parts_needed text`
- `notes text`, `zone_id uuid` (fk, nullable), `photo_urls text[]`, `attachment_urls text[]`
- `map_x float`, `map_y float` (nullable)
- RLS: all can `select`; stewards `insert/update`; deletes admin-only (tune to taste).

### business_dev
- `name text`, `funding_agency text`, `deadline date`, `amount_requested numeric`
- `owner_id uuid` (fk)
- `status text check (status in ('draft','submitted','approved','rejected')) default 'draft'`  — badge
- `stage text check (stage in ('idea','draft','review','submit','decision')) default 'idea'` — kanban column
- `key_requirements text`, `next_action_date date`, `sub_tags text[]`
- `attachment_urls text[]` (proposal + budget)
- `linked_task_ids uuid[]`, `linked_equipment_ids uuid[]`, `linked_biz_dev_ids uuid[]`
- RLS: all can `select`; stewards `insert/update`.

### observations
- `category text`, `description text`, `zone_id uuid` (fk, nullable)
- `file_urls text[]`, `photo_urls text[]`, `map_x float`, `map_y float` (nullable)
- RLS: all can `select`; stewards `insert/update` own.

### sops
- `title text`, `steps text`, `responsible_party text`, `reference_doc_urls text[]`, `category text`
- RLS: all can `select`; stewards `insert/update`.

---

## Storage

One public-ish bucket (e.g. `uploads`) with path conventions per surface: `tasks/{id}/…`, `equipment/{id}/…`, `business_dev/{id}/…`, `avatars/{steward_id}/…`, `map-assets/…`. One reusable upload component writes to it. Storage policies: authenticated users can upload; read access tuned per folder (avatars + map-assets public-read; others authenticated-read).

## Notes

- `stage` vs `status` are intentionally separate — don't collapse.
- All `map_x`/`map_y` are normalized 0–1, never pixels.
- Audit tables (`task_history`, `zone_history`) are append-only; never expose update/delete.
