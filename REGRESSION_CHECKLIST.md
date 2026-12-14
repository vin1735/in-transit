# REGRESSION_CHECKLIST.md

Captured by running the site locally (and against the live Pages build) before the corridor-fix pass, tagged `pre-corridor-fix`. Every item below was independently verified via an automated Chromium pass before any changes in this pass — this is the "must still work" baseline.

- [x] **Title card + entering**: "Enter the museum" renders on load; clicking it hides the title card and engages the 3D view.
- [x] **Walking + collision**: W/↑ moves the camera forward; AABB collision (circle-vs-box, `src/player/collision.ts`) stops the player at walls — confirmed no clipping through any wall segment during manual and automated walks.
- [x] **Every exhibit panel opens and closes**: all 4 entries (`ea-nasir-copper`, `scythian-comb`, `great-mosque-cordoba`, `mongol-yam`) open via `E` near their display and via the `#/exhibit/:id` deep link; each shows an `<h1>` title and a citation line (`p.`/`pp.` pattern present); `Esc` closes every one.
- [x] **Full entry text, citations, images**: each panel renders its full markdown body, source quote with page number, and citation footer. Images: none were sourced yet at the time of this baseline (tracked in `TODO.md`), so every panel showed the no-image fallback text — this was expected at the time, not a regression. (All four entries have images now; see `TODO.md`.)
- [x] **Deep links**: `#/exhibit/<id>` opens straight to that exhibit's panel for all 4 ids.
- [x] **Reader Mode**: `#/read` lists all 4 entries, in `sortYear` order, each with an `<h2>` title, Unit badge, source-type badge, quote, body, and citation. `#/read/:id` scrolls to that entry.
- [x] **Minimap (M) and help overlay (H/?)**: both toggle open/closed; minimap shows the generated floor plan + live player position; help overlay lists the current control scheme.
- [x] **`npm run check:content`**: passes (0 failures, 10 warnings — all expected: placeholder entries under 500 words, logged placeholder markers, and `generated` fields pending `REVIEW.md` approval).
- [x] **`npx vite build`**: succeeds (one expected warning about bundle chunk size — tracked for the Phase 5 performance pass, not a regression).
- [x] **GitHub Pages deploy**: live at https://vin1735.github.io/in-transit/, auto-deploys via `.github/workflows/deploy.yml` on push to `main`.

No console errors observed in any of the above (checked via Chromium's console + page-error listeners during the automated pass).

**Known pre-existing issues this pass is meant to fix** (not new regressions): the scene is too dark in places, the Room 4 floating title text doesn't render (noted in `CLAUDE.md`), artifact display cases show a placeholder plaque instead of a real image, banner text can overflow its panel, and the floor-arrow mesh at each room reads as an ambiguous wedge rather than a clear chevron.
