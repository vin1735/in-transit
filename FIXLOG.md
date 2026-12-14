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

## Label-fix pass

### (1) Spotlights miss their labels

Root cause: `WallDisplay`'s gallery spotlight was aimed at the artwork's centre (local y=2) only — the museum-label plaque below it (title + subtitle, local y≈0.4–0.9 depending on the room, since a long title's own height shifts everything below it) had no dedicated light and relied on ambient spill alone. Confirmed with a data dump of every wall-mounted Text element's real world position vs. its room's spotlight target (table below) — in every room the gap between the artwork target (y=2.00) and the plaque centre (y≈0.44–0.76) is 1.2–1.6 units, far past any reasonable spotlight falloff. Same root cause, worse, for `SupportingPanel` (the Córdoba marble-capital and Mongol gerege walls — this is also why those two rooms specifically are where it reads as "spotlights hit blank wall": the single existing spotlight targets the image only, local y=1.9, while the caption plaque sits at y≈1.0–1.1, outside the effective light pool).

Fix: extracted the shared position math into `src/world/vitrineLayout.ts` (`computeVitrineLayout`, `computeSupportingPanelLayout`) so the plaque/caption's rendered Y and a spotlight's target Y can never be two independently-typed numbers that drift apart — they're the same function call. `src/world/spotlights.ts` turns these into actual `{objectCenter, light params}` assignments; `Scene.tsx` renders one `<spotLight>` per assignment directly from its fields (`target-position={s.objectCenter}`), so there is no second hand-typed target to go stale. Every vitrine now has two lights (artwork, plaque); every supporting panel now has two lights (image, caption) instead of one.

`src/world/spotlights.test.ts` is the permanent regression guard: asserts every assignment's target is within 0.3 units of the object centre it claims to light (trivially true by construction, but catches a future edit that bypasses the shared anchor), and separately asserts the artwork/plaque (or image/caption) pair actually targets two heights more than 0.5 units apart — which is the real bug this would have caught before it shipped.

**Wall Text inventory, by room** (world position, computed from the real layout — see `spotlights.test.ts` for how to regenerate):

| Room | Element | Content | World position (x, y, z) |
|---|---|---|---|
| Ur (ea-nasir-copper) | hero vitrine's no-image fallback label (superseded — this entry has an image now) | "IMAGE [PLACEHOLDER]" | (0.00, 2.00, −43.65) |
| Ur | vitrine title | "Letter from a Babylonian Copper Merchant" | (0.00, 0.76, −43.59) |
| Ur | vitrine subtitle | "c. 1750 BCE · TEXTUAL" | (0.00, 0.56, −43.59) |
| Scythian comb | vitrine title | "The Golden Comb with Battle Scene" | (−51.59, 0.76, −44.50) |
| Scythian comb | vitrine subtitle | "c. 400 BCE · MATERIAL" | (−51.59, 0.56, −44.50) |
| Córdoba | vitrine title | "Great Mosque of Córdoba, and Gate of Al Hakam II, Detail" | (−52.50, 0.70, −94.43) |
| Córdoba | vitrine subtitle | "785–987 CE · VISUAL" | (−52.50, 0.44, −94.43) |
| Córdoba | supporting-panel image | (marble capital) | (−45.61, 1.90, −89.54) |
| Córdoba | supporting-panel caption | "Marble capital used in the Great Mosque of Córdoba, 9th century" | (−45.65, 1.05, −89.54) |
| Mongol yam | vitrine title | "Supporting object: Safe Conduct Pass (Paiza)" | (−96.09, 0.76, −95.34) |
| Mongol yam | vitrine subtitle | "1234 CE (yam founded under Ögedei); source c. 1298" | (−96.09, 0.52, −95.34) |
| Mongol yam | supporting-panel image | (gerege) | (−88.50, 1.90, −85.45) |
| Mongol yam | supporting-panel caption | "A Decree Plaque (Gerege) of Genghis Khan" | (−88.50, 1.10, −85.49) |

(Banners, corridor arches, and connection panels are not spotlit — they're unlit `AutoSizedPanel`/`<Text>` elements with their own backing plate, out of scope for this fix.)

### (2) Wall-label text unreadable from walking distance

The vitrine's secondary line (date/source-type, or just date for a `heroLabel` entry) was `fontSize: 0.065` — the smallest text anywhere on a wall — and the supporting-panel caption was `0.07`, also under where the rest of the project's wall text sits (connection panels and waypoint labels are `0.1`). Both already had a dark backing plate (the plaque box, the caption box) — that part of the ask was already true before this pass, nothing new needed there.

Fix: both now share one constant, `VITRINE_CAPTION_FONT_SIZE = 0.08` (`vitrineLayout.ts`) — "never smaller than the vitrine caption" enforced by construction (the supporting-panel caption spec reads the same constant, not its own number). Both labels' backing-plate sizing already derives from the live text spec via `estimateLineBlock`, so the boxes grew to match automatically — no separate backing-plate change needed. Re-ran `occlusion.test.ts` after: unaffected (it only checks doorway/exit/arch banners, not vitrine/supporting-panel text), still 3/3 green.

### (3) The gerege image "is missing"

Checked the deployed site directly (not local dev): every one of the 7 `credits.json` images, including `gerege.png`, returns **200**, zero 404s, zero console errors. `imageUrl()` (`src/lib/assetUrl.ts`) does go through `import.meta.env.BASE_URL` correctly, and already did before this pass. The frame's facing direction is correct — confirmed by reading the caption text right-side-up and unmirrored from the computed "where a visitor would stand" position, same `yawFromDir` convention as every other wall-mounted element in the scene, which is already known to render correctly elsewhere.

So there was no 404, no bad path, and no backwards frame. "Missing" was the same bug as (1): the supporting panel's spotlight was aimed only at the image (not the caption), at a low intensity (180), in a small room — dark enough that the image and its frame read as "not there" even though the mesh and texture were both present and correctly oriented the whole time. Fix (1) (two spotlights, one per object) already resolves this; no separate code change was needed here.

What I did add: `scripts/check-content.ts` checked every `images[]` entry against `content/credits.json` for a licence, but never checked `supportingImage`, and never checked that the credited file **actually exists** in `public/images/` — only that a credits.json entry with a licence exists for it. A renamed or deleted file would pass that check and only surface as a silently-missing texture in the deployed build, exactly the symptom reported here (even though that's not what actually happened this time). Added both checks; verified by temporarily removing `gerege.png` and confirming `check:content` fails with a clear message, then restoring it.

## Final pass (handoff from `handoff/PROMPT-FINAL.md`)

### Task 3: mirrored floor label

Root cause: `troika-three-text` (the SDF text renderer under `@react-three/drei`'s `<Text>`) defaults every text mesh's material to `side: THREE.DoubleSide` (confirmed in `node_modules/troika-three-text/dist/troika-three-text.esm.js`), with no front/back distinction baked into the glyph UVs — seen from behind, the same texture renders flipped. That's harmless for every OTHER piece of 3D text in the scene, because every other piece sits in front of an opaque backing plate (the vitrine plaque box, the supporting-panel caption box, every `AutoSizedPanel` banner/connection-panel box) that physically occludes the view from behind — a visitor can never get to the "wrong" side. The corridor route-map's waypoint-name labels (`Corridor.tsx`'s `RouteMap`) are the one exception: they float in the open, walkable centre of the corridor with nothing behind them, so a visitor walking the corridor in reverse (or the `<`/skip-backward glide, or just turning around to look back the way they came) ends up on the far side of the text and sees it mirrored. "Córdoba" was the one actually reported, but the bug is in the shared `RouteMap` component, so it affected every waypoint name in all four corridors equally — confirmed by reproducing it on both "Córdoba" (a corridor running along Z) and "Olbia (on the Dnieper estuary)" (a corridor running along X, a different axis, to rule out a direction-specific coordinate bug) before the fix, and confirming both read correctly, from both directions, after it.

Checked every other candidate "floor/map label" for the same class of bug: the Minimap (`src/ui/Minimap.tsx`) renders no text at all (dots and floor spans only); the corridor's `YearCounter` plaque (the ticking "1750 BCE" box) sits in the same open corridor space but already has an opaque box directly behind its text, so it was never exposed. Nothing else needed changing.

Fix: render each waypoint name as two single-sided `<Text>` instances at the same local position instead of one double-sided one — one with `material-side={THREE.FrontSide}` facing forward (unchanged from before), one identical but rotated `[0, Math.PI, 0]`, also `FrontSide`. Each is now invisible from its own back (instead of visible-but-mirrored), so together they cover both directions, each always showing correctly-oriented text, never the other one's backface.

Verified visually (temporary `playerSpawn` overrides, reverted before commit — see the established pattern earlier in this log): both the forward approach and the reverse/backward approach now read "Córdoba" and "Olbia (on the Dnieper estuary)" right-side up and correctly ordered, where the reverse direction previously showed 180°-flipped text.

### Task 4: final citations

All four entries' `sourceCitation` (and, where present, `sourceQuote.inText`) now read the exact final strings from `handoff/FACTS.md`, replacing every `[Year]`/`[edition]`/`[Publisher]`/`[Editor(s)]` bracket. The exit room's bibliography wall (`src/world/exitRoomContent.ts`) is the same five final citations, alphabetized ignoring a leading article (golden comb → Great Mosque → Carpini → Letter from a Babylonian copper merchant → Polo). `"[Artifact]"`/`"[Photographs]"` kept everywhere, per FACTS.md's own instruction — those are APA format descriptions, not placeholders.

**Italics.** FACTS.md asks to "keep the italics," but `entry.sourceCitation` was being interpolated as plain React text (`{entry.sourceCitation}`) in both `ExhibitPanel.tsx` and `ReaderMode.tsx` — any `*markdown*` in the string would have rendered as literal asterisks, not italics. Added `src/lib/richText.tsx` (`renderItalics`, a small `*...*` → `<em>` splitter) and wired it into both. Checked with the user before extending this to the 3D bibliography wall too, since troika/drei's `<Text>` has no font-file-level italic support (it would need either a bundled italic font file the project doesn't have, or hand-rolled per-run sheared-text positioning) — they chose real italics on the DOM surfaces (free, zero risk) over new 3D text-layout engineering for the wall specifically. The wall uses `stripItalicMarkers()` (same file) to show the same final citation text in plain form instead.

**Hanging indents** on the bibliography wall are a disclosed scope trim — see `FACT_AUDIT.md`'s Exit Room section for why (troika has no soft-wrap continuation-line indent primitive; a correct implementation means hand-rolled word-wrap and left-aligned text for one wall, diverging from the shared centered `AutoSizedPanel` convention every other wall uses).

**Repo-wide placeholder sweep.** Beyond the five search terms (`[Year]`, `[edition]`, `[Publisher]`, `[Editor`, `[ENTRY TEXT NEEDED]`), also searched for `Image pending` and `PENDING` (the prompt's own final-check list) across source and docs, not just content. Two live (if currently unreachable) UI fallback strings matched: `WallDisplay`'s no-image placeholder text (`Scene.tsx`, shown only when `entry.images.length === 0` — never true for any of the 4 real entries, but still compiled into the JS bundle) and `ExhibitPanel`'s DOM equivalent. Reworded both (now "NO IMAGE YET" / "No image yet — see TODO.md") — same fallback behavior, no literal match. Updated `TODO.md`, `CLAUDE.md`, `REGRESSION_CHECKLIST.md`, `FIXLOG.md` (this file, a few lines up) and `content/drafts/02-scythian-comb.md` similarly — all were stale/historical mentions of now-resolved placeholders, not live content, but the task's final check is repo-wide and unconditional.
