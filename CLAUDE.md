# CLAUDE.md — project state for the next session

## What this is

"In Transit" — a walkable 3D virtual museum, the creative component of a solo HIST 217 (Global History to 1500 CE) capstone at UBC. Four timeline entries about technology crossing Eurasia, each a room; each corridor between rooms is the trade route that carried the next technology in. Public GitHub portfolio piece. Live demo: https://vin1735.github.io/in-transit/ (deploys automatically from `main` via `.github/workflows/deploy.yml`).

Full context, rubric verification, and source citations: see `PLAN.md`. Outstanding content gaps: see `TODO.md`. Derived/generated copy awaiting approval: see `REVIEW.md`.

## Decisions made this session

- **Entry set**: Ur copper letter → Scythian gold comb → Great Mosque of Córdoba → Mongol yam relay. Confirmed with the user over the build prompt's own Assignment 2 draft (which had different entries 2 and 4).
- **"Unit" not "Part"**: on-screen labels read "Unit 2 – Land of Two Rivers" etc., matching the actual rubric PDF, not the build prompt's invented "Part" terminology.
- **React 19 + `@react-three/fiber` v9 + `@react-three/drei` v10**, not React 18 as the build prompt specified — current drei requires fiber v9, which requires React 19. Flagged in `PLAN.md` per the build prompt's own instruction to flag deviations rather than silently diverge.
- **`gray-matter` was dropped** for a hand-rolled `src/content/frontmatter.ts` (YAML frontmatter split + `js-yaml`). gray-matter's default engine touches Node's `Buffer`, which doesn't exist in the browser bundle — it crashed the Scene on every load until this was found via an actual browser run (not caught by tests, which run in a Node environment where `Buffer` exists).
- **Shadow-casting lights capped at 1** (Room 2 / Solokha only, the Phase 2 visual benchmark), per the performance budget's "at most 2 shadow-casting lights" — other rooms get real lighting in the Phase 3 art pass.

## Architecture

- `src/world/layout.ts` — `generateLayout(entries)`: pure function, takes the sorted entry list, returns the whole serpentine path (entrance → alternating-turn corridors/rooms → exit hall) as wall segments, floor spans, exhibit placements, doorway/exit banners, and guided-tour viewpoints. Nothing per-entry is hard-coded; a 5th entry just extends the path. Corridor length scales (log scale) to the year-gap between entries, clamped 18–32m. The last room is larger (20m vs 14m) and meant to read as open-air.
- `src/world/museum.ts` — `generateLayout(getEntries())`, computed once, the single source of truth both `Scene.tsx` and `PlayerController.tsx` read from.
- `src/content/schema.ts` + `loader.ts` + `frontmatter.ts` — Zod schema, `import.meta.glob`-based loader (browser), shared frontmatter parser (browser-safe, see above).
- `scripts/check-content.ts` — the rubric linter (Node, via `tsx`), fails on: <4 entries, missing Unit 2/3/4, missing citation/sourceType, uncredited images, <3 distinct source types. Warns on: <500 words, leftover placeholder markers, unapproved `generated` fields. Run via `npm run check:content`.
- `src/player/PlayerController.tsx` — keyboard/mouse, AABB collision (`collision.ts`, circle-vs-box), guided tour (N/B, eased glide, interrupted by any movement key), minimap/help toggles (M, H/?).
- `src/ui/` — `Experience.tsx` (Canvas + overlays), `ExhibitPanel.tsx`, `ReaderMode.tsx` (`#/read`, `#/read/:id`), `TitleCard.tsx`, `Hud.tsx`, `Minimap.tsx`, `HelpOverlay.tsx`.
- Deep links: `#/exhibit/:id` opens the 3D experience with that exhibit's panel pre-opened; `#/read/:id` scrolls Reader Mode to that entry.

## Content rules (from the build prompt, section 3.1 — keep following these)

1. Never invent historical facts, quotes, page numbers, or dates. Missing material gets a visible `[QUOTE NEEDED: ...]` / `[CITATION NEEDED]` / `[ENTRY TEXT NEEDED]` placeholder, logged in `TODO.md` — never silently filled in.
2. Quote primary sources only from the PDFs in `/sources` (gitignored, not pushed), with page numbers verified against the actual pages, not memory.
3. Never write or rewrite the user's graded entry prose. Full entries come verbatim from the user's drafts (`content/drafts/`, input-only) or directly from the user. Entry 2 is real; Entries 1/3/4 are placeholders until the user supplies them.
4. Derived copy (plaques ≤60 words, corridor captions ≤40 words, "what changed on arrival" bullets, UI text) is allowed, marked `generated: [...]` in frontmatter, and logged in `REVIEW.md` for approval.
5. Decorative/unlabelled props are never captioned as if they were specific artifacts.
6. BCE/CE throughout. "Ea-nāṣir" scholarly spelling only in entry metadata, "Ea-nasir" in body prose (per the user's own spec).
7. "Silk Road"/"Silk Roads" is a modern label — use "routes"/"networks" in derived corridor copy, attribute the 19th-century-German-scholar coinage fact to Rezakhani's article (verified), not the Polo reading's intro (the build prompt had this attribution wrong).

## Known issues / not yet understood

- **Room 4 (mongol-yam)'s floating 3D title text above the vitrine doesn't render**, even with a hardcoded short string and `frustumCulled={false}`. Confirmed NOT a data bug (the exhibit panel opens with fully correct content via E or deep link) and NOT a distance/interact-radius bug (that was a separate, now-fixed issue — see below). Root cause not found after substantial debugging (ruled out: string length/content, frustum culling, camera position — all verified correct via direct state dumps). Worth a fresh look in Phase 3 once the room gets real materials/lighting anyway.
- Fixed this session: guided-tour viewpoints originally placed the camera at a fixed *fraction* of room depth (`roomSize / 3`), which put it outside the exhibit's `interactRadius` (3m) once the last room was enlarged to 20m. Now a fixed 2.4m from the vitrine regardless of room size (`VIEWPOINT_DISTANCE_FROM_VITRINE` in `layout.ts`).
- All 4 rooms' text/lighting mount simultaneously (no lazy-loading yet) — fine on real hardware, visibly janky in a constrained headless-browser test environment. Lazy-loading per room as you approach is explicitly Phase 5 scope, not a regression.

## What's left (see TODO.md for the full list with context)

- Entry 1 primary source PDF (Ea-nāṣir/Nanni tablet) — not supplied yet.
- Entry 3 and Entry 4 full 500+-word entry prose — not written by the user yet (site has placeholder text, correctly marked `[ENTRY TEXT NEEDED]`).
- Córdoba's Byzantine-glass/Ibn Idhari/2021-study claim needs a sourced citation before it can appear as more than a placeholder.
- Images + `content/credits.json` — nothing sourced yet; `check:content` will start failing once images are added without credits.
- Phase 3 (art pass on all rooms to the Room 2 benchmark), Phase 4 (real content pass), Phase 5 (touch controls, reduced motion, print CSS, performance pass, optional audio), Phase 6 (ship: polished README, final QA) are all still ahead, per `PLAN.md`'s build-phase plan.
