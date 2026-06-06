# Common Ground on Apple Hill — Build 5: Interactive Farm Map

> Paste this into Lovable after the foundation (auth, layout, zones, feed) is in place. This builds the Map screen and the task-to-land linking system. It must work identically on **desktop web** and on **mobile / WebView**.

---

## 1. Goal

Build an interactive map of the property using a single fixed aerial photo treated as a **bounded spatial scene** (not a geographic map — no tiles, no GPS, no lat/lng). Stewards tap the map to see what's happening in each land zone and to place tasks precisely. Admins can draw and edit the zone boundaries.

The property is fixed and self-contained — nothing extends off the photo — so the map behaves like a zoomable, pannable photo with soft edges, not a scrolling world map.

---

## 2. Coordinate model (the key to web + phone parity)

All map positions are stored as **normalized coordinates from 0 to 1** — fractions of the image width and height, not pixels.

- A zone polygon is an array of points: `[[x, y], [x, y], ...]` where each `x` and `y` is between 0 and 1.
- A task pin is a single point `{ x, y }`, each between 0 and 1.

Because coordinates are normalized, the same data renders correctly whether the image is 320px wide on a phone or 1400px wide on a desktop. **Never store pixel coordinates.** Convert to pixels only at render time (multiply by the rendered image's current width/height).

Point-in-polygon tests (to auto-assign a task's zone) also run on these normalized coordinates — a standard ray-casting algorithm. No external geo library needed.

---

## 3. Tech approach

- Render the aerial image inside a pan/zoom container using **`react-zoom-pan-pinch`** (handles pinch-zoom on touch and wheel-zoom + click-drag pan on desktop).
- Overlay an **SVG layer** on top of the image, sized with a `viewBox` matching the image's aspect ratio, for drawing zone polygons and task pins. SVG gives crisp shapes, easy click/tap hit-detection, and resolution independence.
- Constrain panning with the library's bounds so the user cannot drag the photo off-screen (soft edges at the property line). Set a sensible min zoom (fit-to-screen) and max zoom (~4x).
- Host the aerial in a **Supabase Storage public bucket** (e.g. `map-assets/apple-hill-aerial.jpg`). Upload a compressed, progressive JPEG around 2000px wide for fast mobile paint. Store the image's natural aspect ratio so the SVG viewBox matches.

---

## 4. Data model (Supabase)

**zones**
- `id` (uuid), `name` (text), `description` (text, nullable)
- `color` (text — hex), `polygon` (jsonb — array of normalized `[x, y]` points)
- `is_active` (boolean, default true)
- `created_by`, `created_at`, `updated_at`

**tasks** (add these columns to the existing tasks table)
- `map_x` (float, nullable), `map_y` (float, nullable) — normalized pin position
- `zone_id` (uuid fk to zones, nullable) — auto-set by point-in-polygon when a pin is placed

**equipment** and **observations** — also carry `zone_id` (fk, nullable) and optional `map_x` / `map_y`, so they can appear on the map and in a zone's filtered list.

**zone_history** (audit log)
- `id`, `zone_id` (fk), `editor_id` (fk to stewards)
- `action` (`create` | `rename` | `recolor` | `reshape` | `archive`)
- `field_changed`, `old_value`, `new_value`, `changed_at`

Enable RLS: all stewards can read zones; only role = `admin` can insert/update/delete zones and write zone_history.

---

## 5. The map canvas (spatial scene feel)

- On load, start the scene ~4% zoomed in and ease to fit over ~600ms (a subtle "settle"), so it feels alive rather than frozen.
- When a zone is selected, smoothly pan/center that zone in the visible area **above** the bottom sheet (mobile) or to the left of the side panel (desktop), so the selection is never hidden behind UI.
- **Respect `prefers-reduced-motion`:** when set, disable the settle animation and any drift — snap directly to position instead. The motion is decorative and must never be required.
- Skip device-orientation / gyroscope tilt-parallax (permission-prompt friction in WebView, janky payoff).

---

## 6. Zones (display + selection)

- Render each active zone as a translucent SVG polygon: subtle fill in the zone's `color` at low opacity, with a thin border.
- Each zone shows a small label chip with its name and a **load badge** = count of its open tasks. Color the badge by load: calm (sage) when few open, terracotta (`--terracotta`, with cream text) when busy — matching the brand. See `.claude/rules/frontend.md`. This turns the map into an at-a-glance status board.
- Tapping/clicking a zone selects it (brighten its outline) and opens its detail (Section 8).
- On desktop, hovering a zone highlights it; on touch there is no hover state.

---

## 7. Task pins + auto-zoning (available to everyone)

Placing a task on the map is **not** editing the map — every steward can do it.

- **Mobile:** a floating "Task here" button (FAB, bottom-right above the sheet). **Desktop:** a "Task here" button in the map toolbar.
- Pressing it enters *placing mode*; the next tap/click on the map drops a pin at that point.
- Dropping a pin opens the **new-task drawer** pre-filled with `map_x` / `map_y` and the auto-detected `zone_id` (run point-in-polygon against active zones). The steward fills in title, owner, due date, etc., and saves.
- If the pin falls outside every zone, allow it (`zone_id = null`) but show a gentle inline note: "This spot isn't inside a mapped zone."
- Existing tasks with a pin render as small markers on the map; tapping a marker opens that task's detail drawer.

---

## 8. Zone detail — responsive (bottom sheet on phone, side panel on web)

Same content, two presentations:

**Mobile (< 768px): a bottom sheet** (reuse the app's Drawer/Bottom Sheet component).
- Two states: *peek* (~200px — zone name, status dot, load count, tabs, top items) and *expanded* (drag up to ~85vh — full lists). Use Framer Motion drag with a snap point between the two states.
- Tap the map again to drop back to peek; swipe down to dismiss.

**Desktop (≥ 768px): a right-hand side panel** (~360px) that slides in. No drag; it just opens and closes.

**Contents (both):**
- Header: zone name, status dot, "N open" count.
- Tabs: **Tasks / Equipment / Observations**, each with a count, filtered to that zone (`zone_id`).
- A scrollable list of items with avatar, title, and a status hint (e.g. "in 2d", "overdue" in red).
- Tapping any item opens its full detail drawer.

---

## 9. Admin zone editing (admin only)

Gate everything in this section behind role = `admin`. Stewards never see the toggle or any edit handles; zones are read-only to them.

- An **"Edit zones"** toggle (only rendered for admins) switches the map into edit mode.
- In edit mode an admin can:
  - **Draw** a new zone: tap/click to add polygon vertices, close the shape to finish, then name and color it.
  - **Reshape** an existing zone: drag its vertices.
  - **Rename / recolor** via a small inline form.
  - **Archive** a zone (`is_active = false`) — it disappears from the map but its history and any linked items are preserved.
- Every create / rename / recolor / reshape / archive writes a row to `zone_history` (action, field, old → new, editor, timestamp).
- Provide a **"Zone history"** view listing those changes per zone (what changed, by whom, when).

---

## 10. Web vs. mobile behavior summary

| Aspect | Mobile / WebView | Desktop web |
|---|---|---|
| Map | Full-bleed, edge to edge | Fills the content area |
| Controls | Floating glassy pills (search, filter) | Toolbar row |
| Zoom / pan | Pinch + drag | Wheel + click-drag |
| Zone detail | Bottom sheet (peek ↔ expand, draggable) | Right side panel (slide in/out) |
| Place task | "Task here" FAB, then tap | "Task here" button, then click |
| Zone hover | None (touch) | Highlight on hover |

---

## 11. Mobile WebView requirements (apply to this screen)

- All tappable controls (zone chips, FAB, tabs, nav) have a **minimum 44px tap height** and `user-select: none`.
- Top controls respect **safe-area-insets**.
- Disable overscroll bounce on the body; allow scrolling only inside the bottom sheet's list.
- Route transition into/out of the Map screen uses the app's Framer Motion slide.

---

## 12. Acceptance criteria

1. The aerial loads as a bounded, pinch/wheel-zoomable, pannable scene with soft edges — cannot be dragged off the property.
2. Active zones render as labeled translucent polygons with a load badge.
3. Tapping a zone opens its detail (bottom sheet on phone, side panel on web) with Tasks/Equipment/Observations tabs filtered to that zone.
4. "Task here" places a pin; the new-task drawer opens with the pin's normalized coordinates and the correct auto-detected zone.
5. Existing task pins render and open their task on tap.
6. Admins (and only admins) can draw, reshape, rename, recolor, and archive zones; every change is logged to zone_history and visible in a Zone history view.
7. The same zone and pin data renders correctly at any screen size with no recalculation, because coordinates are normalized 0–1.
8. `prefers-reduced-motion` disables decorative motion.
