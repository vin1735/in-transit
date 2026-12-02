# PLAN.md — In Transit

How technology crossed Eurasia before 1500, and what changed when it arrived. HIST 217 capstone creative component (solo, UBC, 2026W Term 1, Prof. Knutson). Public portfolio piece: a first-person 3D virtual museum where rooms are arrival points for a technology and corridors are the trade routes that carried it.

## Rubric checklist (verified against the actual rubric + Assignment 2 PDFs in `/sources`)

| Claim | Verdict |
|---|---|
| ≥4 entries, solo | Confirmed (rubric pp.1,2,4; Assignment 2). Rubric's group-size table says "3" for solo in one spot — internal typo, 4 is correct everywhere else. |
| At least one entry per course unit 2/3/4 | Confirmed. **Rubric wording is "Unit," not "Part"** — exact labels used on-screen: "Unit 2 – Land of Two Rivers", "Unit 3 – Silk Roads & Sea Roads", "Unit 4 – the Caliphate." (Decided with user: match rubric, not the build prompt's invented "Part" label.) |
| One primary source per entry, from course readings | Confirmed, plus: source must come from the **course readings specifically**. |
| Images are context, not the primary source | Not rubric text — the user's own curatorial rule. Kept anyway. |
| 500+ words/entry | Confirmed verbatim, both docs. |
| ≥3 of 4 source types (textual/material/visual/oral) | Confirmed verbatim, rubric p.5 "Multidisciplinary Sources" (20/200). |
| Entries + primary sources ≈ half the grade | Confirmed: Entry Descriptions & Primary Sources = 100/200. "Creativity & Audience" alone is only 30/200 — rest of the grade is 5 smaller criteria. |
| Global history = connections/interactions, not comparison | Rubric repeatedly asks "what are the connections/interactions"; explicit "not side-by-side comparison" framing isn't rubric text verbatim — low stakes, shapes design philosophy only. |
| Audience: non-specialist, eng/science/business undergrads | Confirmed — this is the user's own stated audience from their Assignment 1 submission, not rubric language. |
| Any citation style, consistent | Confirmed (Assignment 2 p.3). |

**Deliverables the site does NOT cover, still owed separately:**
- One-page process reflection (20/200 pts) — not a site page, a separate document.
- "Quality of Final Product" (20/200) requires incorporating instructor feedback from Brainstorm/Entry Rough Draft stages.
- Final project due **Dec 14, 2026**.

## Entry set (confirmed with user)

Using the build prompt's four entries, not the differently-populated Assignment 2 submission draft:

1. **Ur, southern Mesopotamia**, c. 1750 BCE — copper + smelting/alloying knowledge from Dilmun/Magan. Source: Letter from a Babylonian Copper Merchant (Nanni's complaint to Ea-nāṣir). Textual. **Unit 2 – Land of Two Rivers.** Source PDF not yet available — placeholder.
2. **Solokha kurgan, Black Sea**, c. 400 BCE — Greek goldsmithing for Scythian elites. Source: Herodotus + "The Golden Comb with Battle Scene," *The Human Record*, source 24. Material (book's own language calls it "a visual representation"). **Unit 3 – Silk Roads & Sea Roads.** Full draft text available (section 3.3 of build prompt / user's Assignment 2 submission).
3. **Córdoba, al-Andalus**, 785–987 CE — building technology meeting Islamic aniconic rules. Source: Great Mosque of Córdoba + Gate of Al-Hakam II, *Sources of World Societies*, source 9-2, pp.113–114. Visual. **Unit 4 – the Caliphate.** Full entry prose not yet written by user.
4. **Mongol Empire**, 1234 CE (yam founded under Ögedei) — the yam relay network. Source: Marco Polo, *The Human Record*, source 79, pp.399–404 (yam passage pp.403–404). Textual. **Unit 3 – Silk Roads & Sea Roads** (finale room). Full entry prose not yet written by user.

Source-type coverage: textual, material, visual = 3 of 4 types. Passes the rubric requirement.

## Per-entry citation corrections (from source verification — see TODO.md for what's still missing)

- **Entry 2**: cite p.104 for the descriptive text (not pp.106–107), p.107 for the images + Solokha findspot attribution. Herodotus closing quote is verbatim-confirmed, real page is p.107. Book explicitly calls the comb "a visual representation (but fashioned with artistic license)" — plaque copy should acknowledge this tension rather than hide it, while keeping `sourceType: material` per the excavated-object argument.
- **Entry 3**: framing-question wording confirmed (paraphrase only, don't quote more than one line). "(987)" dating confirmed as the textbook's own heading date; no other construction dates appear in this excerpt. Byzantine glass/Ibn Idhari/2021 study claim is **not in any course reading on hand** — needs a source before publishing (see TODO.md).
- **Entry 4**: body-text quote says **"Lamb,"** not "Yam" — "Yam" is footnote-only (fn.31, p.404). Horse-arithmetic inconsistency confirmed (fn.32, "faulty arithmetic," posed as a question, not resolved). Bio framing corrections: headnote calls Marco's *father and uncle* merchants, not Marco; "in custody" not "prison"; "The Million" nickname framing conflates two separate sentences — don't quote as one block. Carpini's real body quote (p.390) is "we had access to fresh horses quite frequently throughout the day" — the "five/seven times daily" phrasing is an editor's footnote citing a different passage. Met paiza slide confirmed present (Lecture 1.12, slide 25/31) despite the lecture's unrelated-looking filename, but accession number 1993.256 doesn't appear on the slide — verify against the Met's own collection page before citing it. "19th-c. German scholar coined 'Silk Road'" is true (von Richthofen, 1870s) but is stated in Rezakhani's article, not Polo's own intro as originally assumed — cite Rezakhani for that fact.

## Stack & structure

Vite + React + TypeScript (strict) + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing` + `zustand`. Hash router (GitHub Pages compatible). Tailwind for DOM overlays. Vitest. ESLint + Prettier. `@fontsource` self-hosted fonts (Cormorant Garamond, Source Serif 4, IBM Plex Mono).

**One deviation from the build prompt, flagged per its own instructions:** the prompt specified React 18, but current `@react-three/drei` (v10) requires `@react-three/fiber` v9, which in turn requires React 19. Pinning to React 18 would mean fighting dependency resolution the whole build and missing fixes in the now-current R3F stack. Using React 19 + fiber v9 + drei v10 instead — all other stack choices unchanged.

```
/content/entries     01-ea-nasir.md, 02-scythian-comb.md, 03-great-mosque-cordoba.md, 04-mongol-yam.md
/content/drafts      raw user drafts (input only)
/sources             rubric + reading PDFs (gitignored, copyrighted course material)
/public/images        optimised webp
/src/world            rooms, corridors, layout generator, materials, lighting
/src/player           controls, collision, guided tour
/src/ui               title card, HUD, exhibit panel, minimap, help, reader mode
/src/content          loader + schema + types
/scripts              check-content.ts, optimise-images.ts
```

## Build phases

- **Phase 0 (done):** read sources, this plan + TODO.md, resolve entry-set and Unit/Part conflicts with user.
- **Phase 1 (current):** scaffold, controls (keyboard, mouse, turn keys), AABB collision, one greybox room + one corridor, exhibit panel wired to Entry 2's real corrected content, Reader Mode skeleton, content loader/schema, `check:content`. Stop for user to walk it.
- **Phase 2:** full serpentine layout generated from entry list (sorted by `sortYear`), banners, guided tour, minimap, help overlay, Room 2 (Solokha) built to near-final visual quality as the benchmark, GitHub Pages deploy, `CLAUDE.md`. Stop for user.
- **Phase 3–6 (sitting 2):** art pass on all rooms, real content for Entries 1/3/4 once user supplies them, accessibility/reach (touch controls, reduced motion, print CSS, performance pass), ship (README, final deploy, QA).
