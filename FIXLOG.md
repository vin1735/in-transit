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
