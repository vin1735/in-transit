# CLAUDE.md — project state for the next session

## What this is

"In Transit" — a walkable 3D virtual museum, the creative component of a solo HIST 217 (Global History to 1500 CE) capstone at UBC. Four timeline entries about technology crossing Eurasia, each a room with the artifact mounted on the wall like a real museum display; each corridor between rooms carries the connection between the two technologies — an arch, a route map, three readable panels, a year counter. Public GitHub portfolio piece. Live demo: https://vin1735.github.io/in-transit/ (deploys automatically from `main` via `.github/workflows/deploy.yml`).

Full context, rubric verification, and source citations: see `PLAN.md`. Outstanding content gaps: see `TODO.md`. Derived/generated copy awaiting approval: see `REVIEW.md`. Root-cause diagnoses from the two fix passes (darkness, controls, corridors, etc.): see `FIXLOG.md`. What currently works, verified: `REGRESSION_CHECKLIST.md`.

## Decisions made across sessions

- **Entry set**: Ur copper letter → Scythian gold comb → Great Mosque of Córdoba → Mongol yam relay. Confirmed with the user over the build prompt's own Assignment 2 draft (which had different entries 2 and 4).
- **"Unit" not "Part"**: on-screen labels read "Unit 2 – Land of Two Rivers" etc., matching the actual rubric PDF.
- **React 19 + `@react-three/fiber` v9 + `@react-three/drei` v10** — current drei requires fiber v9, which requires React 19.
- **`gray-matter` was dropped** for a hand-rolled `src/content/frontmatter.ts` (YAML frontmatter split + `js-yaml`) — gray-matter's default engine touches Node's `Buffer`, which doesn't exist in the browser bundle.
- **Artifacts are wall-mounted, not on a freestanding pedestal.** Early on, each room had a pedestal-and-vitrine in the middle of the floor. The user explicitly asked for an actual-museum feel — artifacts behind glass, mounted on the wall, approached and read in place — so `WallDisplay` in `Scene.tsx` replaced that entirely. Don't reintroduce a freestanding pedestal without being asked.
- **Controls went through two iterations.** Arrows first turned the camera (original build-prompt spec), were briefly changed to "next/previous artifact," then reverted: arrows turn (eased, smooth) again, and `>`/`.`/`<`/`,` (plus `N`/`B` kept as aliases) drive a *pausing* skip-glide that stops at each corridor connection panel. If asked to change controls again, check `FIXLOG.md`'s controls section for why the current scheme is what it is before changing it.
- **Light intensities are physically-scaled (three.js r155+), not the old non-physical scale.** A "spotlight" that looks reasonable on paper at `intensity={20}` is nearly invisible at the physical scale — vitrine spotlights are in the hundreds now. If lights look too dim again, check this before adding more lights.
- **Corridor content (`corridorIn.arch/whereHeaded/whatConnects/whyGlobal`) is the user's own verbatim prose**, not generated copy — don't mark it `generated: true`, don't paraphrase it, don't treat it like the plaque/caption copy that genuinely is AI-derived.

## Architecture

- `src/world/layout.ts` — `generateLayout(entries)`: pure function, takes the sorted entry list, returns the whole serpentine path (entrance → alternating-turn corridors/rooms → exit hall) as wall segments, floor spans, exhibit placements (now wall-mounted, near the room's far wall, not centered), doorway/exit banners, floor-arrow chevron paths, per-corridor `CorridorContent` (arch position, route-map waypoint dots, 3 connection-panel positions, from/to year), and guided-tour viewpoints. Nothing per-entry is hard-coded; a 5th entry just extends the path.
- `src/world/museum.ts` — `generateLayout(getEntries())`, computed once, the single source of truth every world/player component reads from.
- `src/world/Scene.tsx` — `WallDisplay` (wall-mounted case, image-aware via `DisplayImage`/`useTexture`, falls back to an "IMAGE PENDING" labelled placeholder), `FloorArrow` (flat chevron `THREE.Shape`, pulses, brightens on `arrowPulseAt`), `DoorwayBanner`/`ExitBanner` (both thin wrappers around `AutoSizedPanel`).
- `src/world/AutoSizedPanel.tsx` — shared panel component: measures its (possibly multi-line) text via an analytic estimate (`textMetrics.ts`, not troika's internal sync callbacks) and sizes its backing mesh to fit, instead of a fixed box the text can overflow. Used by room banners, exit banners, and all corridor signage.
- `src/world/Corridor.tsx` — renders one corridor's content: the arch (an `AutoSizedPanel`), `RouteMap` (floor strip + waypoint dots + a progress-driven animated line + a `YearCounter` plaque that ticks as you walk, computed from live player position projected onto the corridor's start/end), and the three `ConnectionPanel`s (also `AutoSizedPanel`s, glow when `highlightedPanelKey` matches during a guided pause).
- `src/content/schema.ts` + `loader.ts` + `frontmatter.ts` — Zod schema (now includes `corridorIn.arch/whereHeaded/whatConnects/whyGlobal`, all optional), `import.meta.glob`-based loader (browser), shared frontmatter parser (browser-safe).
- `src/lib/assetUrl.ts` — `imageUrl()` prefixes with `import.meta.env.BASE_URL`; use this for every image reference (3D texture and DOM `<img>`) since GitHub Pages serves from a subpath and plain string paths don't get Vite's `base` rewrite.
- `scripts/check-content.ts` — the rubric linter (Node, via `tsx`). Run via `npm run check:content`.
- `src/player/PlayerController.tsx` — keyboard/mouse, AABB collision, smooth eased arrow-key turning, and a **pausing multi-waypoint skip-glide** (`buildSkipWaypoints` → arch → panel 1 → panel 2 → panel 3 → next viewing spot, each with its own pause, at ~3 m/s). Also tracks proximity to corridor connection panels (not just exhibits) and opens them via `E`.
- `src/ui/ExhibitPanel.tsx` — handles **two** kinds of readable overlay in one component: the full exhibit panel (`activeExhibitId`) and a simpler `CorridorPanelOverlay` branch (`activeCorridorPanel`) for connection-panel text. Don't build a second overlay component for corridor panels — extend this one.
- `src/ui/ReaderMode.tsx` — lists all entries; "The connection" section (using the same `corridorIn` fields) renders before each entry whose `corridorIn.whereHeaded` is set.
- Deep links: `#/exhibit/:id` opens the 3D experience with that exhibit's panel pre-opened; `#/read/:id` scrolls Reader Mode to that entry.

## Content rules (from the build prompt, section 3.1 — keep following these)

1. Never invent historical facts, quotes, page numbers, or dates. Missing material gets a visible `[QUOTE NEEDED: ...]` / `[CITATION NEEDED]` / `[ENTRY TEXT NEEDED]` placeholder, logged in `TODO.md` — never silently filled in.
2. Quote primary sources only from the PDFs in `/sources` (gitignored, not pushed), with page numbers verified against the actual pages, not memory.
3. Never write or rewrite the user's graded entry prose, or their corridor connection text — both come verbatim from the user. Entry 2 is real; Entries 1/3/4 are placeholders until the user supplies them.
4. Derived copy (plaques, corridor captions, "what changed on arrival" bullets, UI text) is allowed, marked `generated: [...]` in frontmatter, and logged in `REVIEW.md` for approval. The newer `corridorIn.arch/whereHeaded/whatConnects/whyGlobal` fields are **not** derived copy — see decisions above.
5. Decorative/unlabelled props are never captioned as if they were specific artifacts.
6. BCE/CE throughout.
7. "Silk Road"/"Silk Roads" is a modern label — use "routes"/"networks" in derived corridor copy.

## Known issues

- **Touch controls don't exist yet.** A later fix-pass brief assumed they did ("keep the joystick and look controls as they are") — they don't; `TODO.md` already flagged this as unbuilt (Phase 5 scope). Don't build a touch scheme without being asked; it's real scope, not a quick fix.
- **Two corridor route-map simplifications, disclosed in `FIXLOG.md`**: Córdoba's second ("Constantinople → Córdoba by sea") route isn't rendered as a second line on the floor map (would need a real data-model change — an array of routes per corridor, not one); the Mongol corridor's "roads radiating from Khanbaliq" renders as one line with dots, not a radiating diagram.
- All 4 rooms' + corridors' content mounts simultaneously (no lazy-loading yet) — fine on real hardware, and the scene is heavier now with the full corridor system. This caused real test flakiness (a synthetic single keydown sent during the heavier initial synchronous setup can be missed, unlike a real held key's OS auto-repeat) — fixed in the tests (`tests/smoke.spec.ts` uses pulsed keydowns and polls for actual UI state), not the app. Lazy-loading per room as you approach is still Phase 5 scope, but would also shrink this window for real users on slower devices — worth prioritizing a bit higher than before given this.
- The old "Room 4 title text doesn't render" bug from Phase 2 appears to have resolved itself as a side effect of the `WallDisplay` rewrite (confirmed rendering correctly in the latest baseline screenshots) — not deliberately fixed, just no longer reproducible under the new component.

## What's left (see TODO.md for the full list with context)

- Entry 1 primary source PDF (Ea-nāṣir/Nanni tablet) — not supplied yet.
- Entry 3 and Entry 4 full 500+-word entry prose — not written by the user yet (site has placeholder text, correctly marked `[ENTRY TEXT NEEDED]`).
- Córdoba's Byzantine-glass/Ibn Idhari/2021-study claim needs a sourced citation before it can appear as more than a placeholder.
- Images + `content/credits.json` — nothing sourced yet; `check:content` will start failing once images are added without credits. The loading path (`imageUrl()`, `DisplayImage`) is ready for when they arrive.
- Phase 3 (art pass on all rooms to the Room 2 benchmark — note Room 2's bespoke styling may need reconciling with the new `WallDisplay`/corridor system), Phase 4 (real content pass), Phase 5 (touch controls, reduced motion, print CSS, performance/lazy-loading pass, optional audio), Phase 6 (ship: polished README, final QA) are all still ahead.
- `tests/smoke.spec.ts` (Playwright, Chromium + WebKit) is the regression safety net — run via `npx playwright test` with the dev server available (its `webServer` config starts one if needed). Baseline screenshots live in `tests/baseline/`.
