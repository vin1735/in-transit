# TODO.md

Things the user owes before Phase 4 (real content pass) can complete. Nothing here blocks Phase 1–2 (greybox/engine work).

## Blocking content gaps

- [ ] **Entry 1 primary source.** The Ea-nāṣir / Nanni copper-complaint tablet PDF is not in `/sources`. Need the actual PDF (with page/line numbers) before writing real quotes or a citation. Until supplied, `content/entries/01-ea-nasir.md` uses `[QUOTE NEEDED: Nanni's complaint to Ea-nasir, specific lines]` placeholders.
- [ ] **Entry 3 full draft (Córdoba, 500+ words).** Not yet written by user. `content/entries/03-great-mosque-cordoba.md` is a placeholder with `status: draft` and a `[ENTRY TEXT NEEDED]` marker.
- [ ] **Entry 4 full draft (Mongol yam, 500+ words).** Not yet written by user. `content/entries/04-mongol-yam.md` is a placeholder with `status: draft` and a `[ENTRY TEXT NEEDED]` marker.
- [ ] **Córdoba's Byzantine-glass / Ibn Idhari (c.1312) / 2021 Gómez-Morón et al. study claim** does not appear in any course reading currently in `/sources`. Need to know: is this from a lecture, the Conrad "What is Global History" reading, or should it be cited directly to the 2021 journal article as outside supporting context (not a graded primary source)? Until resolved, this claim is marked `[CITATION NEEDED]` wherever it appears in derived copy.

## Non-blocking but needed before final submission

- [ ] **Anthology front-matter** for *The Human Record* (edition, city, publisher, year) — not present in any PDF on hand (both PDFs are excerpt scans, no title/copyright page). Citation brackets for Entries 2 and 4 are left as `[edition]. [City]: [Publisher], [Year]` until supplied.
- [ ] **Met paiza accession number** ("1993.256") does not appear in the Lecture 1.12 slide that otherwise confirms the object (slide 25/31) — verify directly against the Met's online collection record before using it in a citation. This is supporting context only, not the Entry 4 primary source, so it's low priority.
- [ ] **Instructor feedback** on the Brainstorm and Entry Rough Draft submissions — the rubric's "Quality of Final Product" criterion (20/200) explicitly grades whether this was incorporated. If feedback exists, it should inform entry text before Phase 4 locks content.
- [ ] **One-page process reflection** (20/200 pts) — a separate written deliverable, out of scope for this site. Flagging so it isn't missed before the Dec 14, 2026 deadline.
- [ ] Manual spot-check of every transcribed quote against the actual page images before publishing — the Entry 2, 3, and 4 source PDFs are scanner output with no text layer; all quotes currently in the content files were transcribed by an agent reading page images, not OCR'd or machine-extracted.

## Images / credits

- [ ] No images have been sourced or placed in `/public/images` yet. Phase 4 needs: Entry 1 artifact photo (likely British Museum, Ea-nāṣir tablet BM 131236, CC BY-NC-SA 4.0), Entry 2 comb photo (Wikimedia Commons, check `File:Scythian_comb.jpg` licence), Entry 3 two photos (Wikimedia Commons, matching the textbook's interior-arcade and gate-of-Al-Hakam-II views), Entry 4 Met paiza (Met Open Access, public domain/CC0, accession number pending verification above).
- [ ] `content/credits.json` not yet created — must be populated per image before `check:content` will pass (it fails if any image lacks a credits entry with a licence).

## Logged placeholders currently in entry files

(Populated as placeholders are added during Phase 1 — see `[QUOTE NEEDED]`, `[CITATION NEEDED]`, and `[ENTRY TEXT NEEDED]` markers directly in `content/entries/*.md`.)

## Known engineering issue (Phase 2)

- [ ] Room 4 (Mongol yam)'s floating 3D title label above the vitrine doesn't render, for reasons not yet root-caused (the exhibit itself works fully — correct content opens via the `E` key or a direct link). See `CLAUDE.md`'s "Known issues" section for what's already been ruled out. Worth another look during the Phase 3 art pass on that room.
