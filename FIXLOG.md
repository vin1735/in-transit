# FIXLOG.md

Root-cause diagnosis for each issue, written before any fix, per the fix-pass instructions.

## (a) Why the scene is so dark

Two compounding causes, not one:

1. **Three.js r187 (current `three` version) has no "legacy lights" mode anymore** — `PointLight`/`SpotLight` intensity has been physically-based (candela) since r155, with no opt-out. The vitrine spotlights were set to `intensity={22}`/`{34}` — values calibrated for the old non-physical scale. Under the current physical scale those are very dim for a multi-metre room; they contribute far less than they visually appear to on paper.
2. **`@react-three/fiber`'s `Canvas` already defaults to `ACESFilmicToneMapping`** (confirmed in `node_modules/@react-three/fiber` — it sets `gl.toneMapping = THREE.ACESFilmicToneMapping` unless overridden), but `toneMappingExposure` defaults to `1`, and nothing in `Experience.tsx` raises it. ACES compresses mid-tones more aggressively than no tone mapping, so with dark base material albedos (`#2b241c` floor, `#3a3228` walls) and no exposure boost, the net result reads as "a void," not "a moody gallery."

**Fix:** set an explicit `toneMappingExposure` on the `Canvas`'s `gl` prop, and recalibrate every spot/point light's intensity for the physical unit scale (orders of magnitude higher than before). Keep ACES (it's already on, which is correct) rather than switching tone-mapping modes.

## (b) Why the vitrine shows a black rectangle instead of the artifact image

There are no artifact images yet — this is tracked honestly in `TODO.md` ("No images have been sourced or placed in `/public/images` yet"). The dark rectangle is `WallDisplay`'s placeholder plaque mesh (`src/world/Scene.tsx`), standing in for where a real photo texture will go. It reads as broken because it's unlabelled and dimly lit, not because anything is actually failing to load.

**Real latent bug underneath, though:** your instinct about `BASE_URL` is correct for when real images do get added. The site deploys to `https://vin1735.github.io/in-transit/` (a subpath), and Vite does **not** automatically rewrite a plain string path like `/images/foo.webp` to include the `base` — only import-time asset references get that rewrite. A raw `src="/images/foo.webp"` would 404 on Pages while working fine in local dev (which is exactly the kind of bug that hides until deploy). There's no code path using images yet to exhibit this today, but it would hit the moment Phase 4 adds real photos.

**Fix:** add a small `getAssetUrl()` helper that prefixes with `import.meta.env.BASE_URL`, wire it into both the 3D texture-loading path and the DOM `<img>` path now, and make the current placeholder clearly read as "image pending" rather than looking like a bug.

## (c) Why 3D text looks soft/blurry, and why banner text overflows

- **`dpr` is already `[1, 2]` by default** in this R3F version (confirmed in source) — so this isn't a missed-retina-scaling bug. The softness instead comes from two things: drei `<Text>`'s default `sdfGlyphSize` (64) is a little low for large headline-sized banner text viewed up close, and — more significantly — none of the `<Text>` instances set `toneMapped={false}`. Since ACES tone mapping is active (see (a)), text material color gets compressed through the same tone curve as the rest of the scene, muddying contrast on the warm gold/cream palette and reading as "soft" even though it's pixel-sharp.
- **Banner overflow**: `DoorwayBanner`/`ExitBanner` give the text a `maxWidth` but the backing panel behind it is a separate mesh with a **fixed** `boxGeometry` size. When wrapped text needs more than ~1 line at that width, it overflows the fixed-size panel both the user is reporting is "Next: The Golden Comb with Battle Scene · c. 400 BCE →" clipping — that string wraps to 2+ lines at the banner's `fontSize`, but the panel behind it was sized for ~1 line.

**Fix:** set `toneMapped={false}` and a higher `sdfGlyphSize` on every in-world `<Text>`; replace the fixed-size banner panels with a measure-then-size approach (drei `Text`'s `onSync` callback exposes the laid-out bounding box, which sizes the backing mesh to the real content instead of the other way round).

## (d) What the yellow wedge on the floor is

It's `FloorArrow` in `src/world/Scene.tsx` — a 3-sided `coneGeometry` (`args={[0.45, 1.1, 3]}`) laid flat, meant as a minimal directional marker. A 3-sided cone reads as an ambiguous triangular wedge, not a chevron, and there's only one per room rather than a path of them leading to the next doorway.

**Fix:** replace with an actual chevron silhouette (a `THREE.Shape`-based flat arrow, not a cone), generate a **series** of them spaced along the real path (display → exit → down the corridor → next doorway) instead of one marker, and animate a per-arrow pulse in sequence.

---

Proceeding into the fixes in the order listed in the spec (readability → controls → wayfinding → corridors). Commits stay small and local; nothing gets pushed/deployed until everything below is green, per "deploy only after everything is green."

## What actually got built (summary)

- **Readability**: `toneMappingExposure={1.35}` on the Canvas; every vitrine spotlight recalibrated to physical-scale intensity (hundreds, not tens); `material-toneMapped={false}` + `sdfGlyphSize={128}` on every in-world `<Text>`; `AutoSizedPanel` (`src/world/AutoSizedPanel.tsx`) measures each banner's actual text block (via an analytic estimate, not a fixed box) and sizes the backing panel to fit, used by room banners, exit banners, and all corridor signage.
- **Image loading**: `src/lib/assetUrl.ts`'s `imageUrl()` prefixes with `import.meta.env.BASE_URL`; wired into both `WallDisplay`'s 3D texture path (`useTexture`) and `ExhibitPanel`'s `<img>` path. No real images exist yet, so this is "ready, not yet exercised" — same honest caveat as before.
- **Controls**: arrows turn (eased, ~90°/s) again; W/A/S/D walk/strafe unchanged; `>`/`.` and `<`/`,` (plus the old `N`/`B` kept working, per "nothing that works now is allowed to break") trigger a **pausing** skip-glide built in `PlayerController.tsx` — a waypoint queue (arch → panel 1 → panel 2 → panel 3 → next viewing spot) walked at ~3 m/s, pausing 2.5s at each connection panel with `highlightedPanelKey` set so `ConnectionPanel` can glow. Any real movement key (including the arrow-turn keys) cancels it immediately.
- **Wayfinding**: `FloorArrow` is now a flat `THREE.Shape` chevron, generated as a **path** (`pointsAlong()` in `layout.ts`) from each display to its exit and all the way down each corridor — not one marker per room. Each pulses on its own phase; `useGameStore`'s `arrowPulseAt` (set whenever an exhibit or corridor panel closes) brightens nearby arrows and shows a 3s "Follow the yellow arrows" HUD hint.
- **Corridors**: `CorridorContent` (new type in `layout.ts`) is generated per corridor — an arch sign, a route-map floor strip with waypoint dots and a progress-driven glowing line, a year counter that ticks between the two entries' years as you walk, and three connection panels on alternating walls. The actual words (arch/whereHeaded/whatConnects/whyGlobal) are **your verbatim text**, added to each entry's `corridorIn` frontmatter block — not `generated: true`, since you wrote them, not me. `E` opens a connection panel in the same `ExhibitPanel` component (a `CorridorPanelOverlay` branch inside it, not a second component). Reader Mode shows the same text under "The connection" between each pair of entries.

## Scope trims (disclosed, not silently dropped)

- **Córdoba's second route line** ("Constantinople → Córdoba by sea," dashed): not rendered as a second line on the floor map. The single Damascus → North Africa → Córdoba route renders; the sea route is still described in the entry's own prose. Rendering two independent route lines per corridor would have meant a real data-model change (an array of routes, not one) for one corridor's flourish — flagged rather than built under this pass's time budget.
- **Mongol corridor's "roads radiating from Khanbaliq with station dots along each"**: same call — the route map renders one Karakorum → Khanbaliq line with dots, not a radiating multi-road diagram.
- **Touch controls**: the spec says "keep the joystick and look controls as they are" — they don't exist yet in this codebase (confirmed via `TODO.md`, which already flagged this as unbuilt). Nothing to "keep"; not building a touch control scheme from scratch wasn't asked for here and is real scope beyond this pass.

## Bugs found during this pass's own verification (not in the original 4, worth recording)

- **Zustand re-render thrashing**: the skip-glide's cancel-on-movement-key handler called `setHighlightedPanelKey(null)` unconditionally on every keydown, including the browser's repeat events while a key is held — zustand notifies subscribers on every `set()` regardless of whether the value changed, so this re-rendered every `ConnectionPanel` dozens of times a second during ordinary walking. Fixed with a guarded `clearHighlight()` that only calls the setter when the value is actually non-null.
- **Initial-mount jank vs. Playwright's single-keydown model**: the scene now does more synchronous setup on first mount (SDF font atlases for the full corridor system, built eagerly for every room). Playwright's `keyboard.down()` sends exactly one keydown and does not simulate OS auto-repeat; a keydown that lands during that setup window can be missed with nothing to retry it, where a real held key's repeat would just resend a moment later. This surfaced as the test suite's own flakiness, not a product bug — confirmed by testing against the production build directly. Fixed the **tests** (periodic up/down pulses instead of one long hold, polling for actual UI state instead of a fixed sleep) rather than the app. Worth revisiting in the Phase 5 performance pass regardless (lazy-loading per-room content, per `CLAUDE.md`, would also shrink this window for real users on slower devices).
- **Close-viewing-distance overlap**: at the original 2.4 m guided-tour viewing distance, the in-3D museum-label plaque text could crowd the DOM "Press E to read" HUD prompt at the bottom of the screen. Backed the viewing distance off to 3.2 m (still under the 3.5 m interact radius).

## Final pass (handoff from `handoff/PROMPT.md`) — new root causes found

### Wall-plaque title/subtitle overlap (Golden Comb, Córdoba, Yam — not Room 1)

The museum-label plaque in `WallDisplay` (`Scene.tsx`) was hand-rolled, not built on `AutoSizedPanel` — title and subtitle both sat at **fixed** y-offsets. Room 1's title is short enough to fit one line, so it happened to look fine; any longer title (all three other entries) wraps to two lines, and the fixed subtitle position sat right where that second line now was. Separately, the display case's glass pane (a semi-transparent mesh in front of the vitrine) occupies a fixed vertical band — my first fix attempt grew the plaque block from a fixed center, which pushed the title *up* into that band and dimmed it. Final fix: pin the title's top edge exactly where the original single-line title's top always sat, and let a wrapped title grow only *downward* from there, so growth never reaches the glass.

### Corridor banner overlap (arch vs. the previous room's exit banner)

Each corridor's arch panel sat only 1.5m past the previous room's exit banner ("Next: ..."), facing the same direction — close enough to visually overlap down the hallway. Increased the gap to 4m (`ARCH_DISTANCE_FROM_CURSOR` in `layout.ts`).

### Banner template: a genuinely too-wide board, caught by the new occlusion test

Building the fixed-size "one banner template" this pass (doorway/exit/arch all share `BANNER_BOARD_SIZE`), the first width I picked (3.8m) was sized against `CORRIDOR_WIDTH` (4m) without accounting for wall thickness. Walls are 0.3m thick, so a corridor's *clear* opening is actually 3.7m, and a 3.8m-wide board's edges land 0.05m inside the wall's physical geometry — a real, if small, clip. Caught by the new occlusion test (`src/world/occlusion.test.ts`), not by eye. Also confirmed, by reasoning through it, that this specific bug couldn't have been fixed by `resolveBannerOcclusions`'s push-back mechanism alone — pushing a banner further along its approach direction doesn't change its *sideways* extent, so a too-wide board stays blocked no matter how far back you push it. The real fix had to be the board width itself (3.4m, with real margin under 3.7m), not a position correction. `BANNER_BOARD_SIZE` lives in `textMetrics.ts`; the occlusion system (`src/world/occlusion.ts`) still runs as a general safety net for genuine line-of-sight obstructions (e.g. a wall corner at a turn), and the test suite now asserts zero occluded banners on every run.
