# FACT_AUDIT.md

Every historical claim visible anywhere on the site, checked against `handoff/FACTS.md` and the entry files. Method: I read every plaque, banner, corridor panel, caption, map label, and body paragraph currently rendered (or queued to render, for the exit room — see note at the bottom), and matched each claim to the line in `FACTS.md` or an entry's own body text that supports it. Anything without a match was cut or reduced to what's supported. This file is the record of that pass, not a claim that nothing could still be wrong — please spot-check it.

## Entrance hall / title card

No historical claims (site title, subtitle, and thesis only — `src/site.config.ts`). Nothing to audit.

## Room 1 — Letter from a Babylonian Copper Merchant (`ea-nasir-copper`)

Full entry text and source PDF supplied this pass (`handoff/sources/ea-nasir-sws-2-4.pdf`, *Sources of World Societies* 2-4, pp. 24–25). Checked every claim below against that PDF directly, not just against FACTS.md's summary of it.

| Claim | Support | Action |
|---|---|---|
| Nanni (copper merchant) wrote to Ea-nasir (copper smelter); tablet from Babylon; "probably the world's oldest customer-service complaint" | FACTS.md ¶1; confirmed verbatim on source p. 24 | Kept. |
| Ea-nasir promised Gimil-Sin fine-quality ingots; gave Nanni's messenger (Sit-Sin) bad ones with "take them or go away" | FACTS.md ¶2; confirmed verbatim p. 25 | Kept. |
| Nanni's money bag deposited with Ea-nasir; messengers sent back empty-handed, through enemy territory | FACTS.md ¶3; confirmed p. 25 | Kept. |
| "the merchants who trade with Telmun [a trading center on the Persian Gulf]" | FACTS.md ¶4; confirmed verbatim p. 25 (editor's own bracketed gloss) | Kept. |
| One mina of silver "which I owe (?) you"; 1,080 pounds of copper given to the palace | FACTS.md ¶5; confirmed verbatim p. 25 | Kept. |
| Threat: accept only fine-quality copper from now on, select/take ingots individually in his own yard, exercise right of rejection | FACTS.md ¶6; confirmed verbatim p. 25 | Kept. |
| Pull-quote: "What do you take me for, that you treat somebody like me with such contempt?" | Confirmed verbatim p. 25 | Used as the exhibit's sourceQuote, cited `("Letter from a Babylonian Copper Merchant," 2017, p. 25)` per your handoff instruction. |
| "gentlemen like ourselves" (body, bias paragraph) | Not quoted in FACTS.md's own bullets, but **confirmed verbatim** on source p. 25: "I have sent as messengers gentlemen like ourselves" — a direct quote from the primary source itself | Kept, no flag needed — verified against the source PDF, not invented. |
| Textbook pairs this letter with a 2-5 letter (ca. 1200 BCE) from Khay, a temple official, to Montuhi, mayor of Elephantine, about poor-quality honey | FACTS.md ¶7; confirmed verbatim p. 25 | Kept. |
| Translation credit: L. Oppenheim (Ed.), *Letters from Mesopotamia* (1967), pp. 82–83 | FACTS.md citations section; confirmed verbatim in the source's own footnote, p. 24 | Used in `credits.json`'s `ea-nasir-letter` entry. |
| `place`, `title`, `unit`, `sourceType` | Task instruction | Set to Babylon / "Letter from a Babylonian Copper Merchant" / "Unit 2 – Land of Two Rivers" / textual, exactly as given. |
| ~~"Ur"~~, ~~Dilmun~~, ~~Magan~~, ~~Bahrain~~, ~~Oman~~, ~~tin~~, ~~bronze~~, ~~cuneiform~~, ~~British Museum~~, any claim about where the copper was mined | FACTS.md: **"Do not use"** list for this entry | **Removed everywhere** — `place`, `coords`, `technology`, `images`, corridor waypoints/captions all rewritten without them. Whole-repo whole-word grep for all nine terms, after the edit, returns zero hits outside this changelog and `FACTS.md` itself. |
| Vitrine image: `ea-nasir-letter-page.jpg` (the printed translation page, not a tablet photo) | Task instruction + `handoff/images/` | Added as `images[0]`, loaded via `imageUrl()` (`import.meta.env.BASE_URL`), same `WallDisplay`/spotlight code path as every other vitrine — no new rendering code needed. No `heroLabel` override, since (like Entries 2–4's hero images) this image *is* the primary source as printed, not a stand-in supporting object. |

### Corridor 0 (entrance → Room 1)

| Claim | Support | Action |
|---|---|---|
| Arch: "Into the Gulf trade · c. 1750 BCE" | `corridors-and-exit.md` | Applied verbatim. |
| Waypoints: Telmun (generic Persian Gulf dot, no modern country name) → Babylon | `corridors-and-exit.md`; FACTS.md ¶4 | Applied. Previous waypoint list (Magan/Dilmun/Ur) removed entirely. |
| whereHeaded: "Babylon, around 1750 BCE. A copper merchant named Nanni is about to complain, in writing, about bad copper." | `corridors-and-exit.md` | Applied verbatim. |
| whatConnects: "Nanni traded alongside the merchants who dealt with Telmun... Copper moved as ingots, value was weighed in silver, and agents carried money and goods between partners who were far apart." | `corridors-and-exit.md`; FACTS.md ¶4–5 | Applied verbatim. |
| whyGlobal: "A merchant's business depended on strangers far away, and on whether those strangers could be trusted." | `corridors-and-exit.md` — interpretive framing, not a factual claim (same category as other rooms' whyGlobal lines) | Applied verbatim. |

## Room 2 — Scythian gold comb (`scythian-comb`)

| Claim | Support | Action |
|---|---|---|
| Corridor 1 arch/label: ~~"From Ur, c. 1750 BCE..."~~ | Entry 1's `place` is now Babylon, not Ur | **Changed** to "From Babylon, c. 1750 BCE → To the Black Sea steppe, c. 400 BCE." |
| Corridor 1 whatConnects, first sentence: ~~"In Ur, metal travelled as cargo."~~ | Same | **Changed** to "In Babylon, metal travelled as cargo." Rest of the paragraph unchanged (already matched `corridors-and-exit.md`). |
| Scythians were nomadic pastoralists, controlled western steppe c. 700–300 BCE, Ukraine/Russia/Georgia(/Armenia/Azerbaijan) | FACTS.md ¶1 | Kept (body, unchanged from your handoff text). |
| Miletus colonists settled northern Black Sea coast c. 650 BCE; Olbia on the Dnieper estuary; grain south, pottery/metalwork north | FACTS.md ¶2 | Kept. |
| Comb made c. 400 BCE, likely Greek goldsmith living among Scythians, State Hermitage Museum, found by a Scythian king's skull, likely shows Scyles' death (artistic licence) | FACTS.md ¶4 | Kept. |
| Armour/clothing details (Corinthian helmet, pelta, gorytos, etc.) | FACTS.md ¶4 | Kept. |
| Scyles story: dressed/worshipped Greek inside the city of the Borysthenites (most likely Olbia), deposed, beheaded by Octamasades | FACTS.md ¶5 | Kept — body text now says "Borysthenites, most likely Olbia" instead of flatly "Olbia," matching FACTS.md's own hedge. |
| ~~"Solokha"~~ (place field, plaque, waypoint name, body) | FACTS.md: **"Do not use: Solokha, the Bosporus"** | **Removed from every rendered location**: `place` → "A Scythian kurgan north of the Black Sea (modern Ukraine)"; plaque rewritten; waypoint renamed "Scythian kurgans"; body no longer names the find-site. (`content/drafts/02-scythian-comb.md` still had it — not loaded by the site, so not a live-site violation, but fixed anyway during Task 4's repo-wide placeholder sweep since it was trivial.) |
| ~~"the Bosporus"~~ (waypoint name) | Same rule | **Renamed** to "Black Sea coast" — same coordinates (a real point on the sea route), just not the specific forbidden name. |
| Herodotus quote + in-text citation | FACTS.md citations section | Kept, added `(Andrea & Overfield, 2016, p. 107)` next to the quote (final citation, Task 4 of the final pass). |
| `sourceCitation` | FACTS.md citations section | **Finalized** (Task 4): brackets (`[Year]`, `[edition]`, `[Publisher]`) replaced with the real values (2016, 8th ed., Cengage Learning), and the anthology's full title corrected to include "*: Vol. 1. To 1500*", matching FACTS.md exactly. |

## Room 3 — Great Mosque of Córdoba (`great-mosque-cordoba`)

Full entry text supplied this pass; this room had the most to check.

| Claim | Support | Action |
|---|---|---|
| 711 Umayyad conquest of Iberia (Visigothic Kingdom, became al-Andalus) | FACTS.md ¶1 | Kept. |
| Umayyad Caliphate 661–750, capital Damascus; Abbasid rebellion 750; Baghdad founded 762 | FACTS.md ¶2 | Kept. |
| Abd ar-Rahman I fled Damascus, founded emirate 756, capital Córdoba, founded Great Mosque 785 | FACTS.md ¶3 | Kept. |
| ~~9th-century marble capital, now Archaeological Museum Madrid~~ | **No longer in FACTS.md's Córdoba section** (the final handoff dropped it) | **Removed completely** (Task 2 of the final pass): the wall exhibit (image plane, both spotlights, caption, backing plate), the `images[]`/`supportingImage` entries, the `credits.json` entry, the image file itself, the `technology` field's clause, the `changedOnArrival` bullet, and the one body sentence naming it — all gone. Nothing renders at that wall spot; it's now plain wall with no light pool. |
| Library held 400,000 books; chess entered Europe through Córdoba | FACTS.md ¶5 | Kept. |
| Euclid's *Elements* translated into Arabic in Baghdad; al-Khwarizmi's *Algebra* | FACTS.md ¶6 | Kept (Al-Khwarizmi fact not currently surfaced on-site, no issue — not claiming it). |
| No human/animal figures treated as idolatry in a place of worship; source = two photos (interior, Gate of Al Hakam II); textbook frames it against "cathedrals of medieval Christian Europe" | FACTS.md ¶8 | Kept, including the Eurocentrism-critique paragraph in the body (this is commentary on the source's bias, not a new claim). |
| ~~"Byzantine glass mosaic" gift~~ (`technology` field, old `plaque`, old `changedOnArrival` bullet, old `whatConnects`) | FACTS.md: **"Do not use: the Byzantine mosaic or glass gift, Ibn Idhari, the 2021 lab study, Kairouan"** | **Removed from every location.** This was the one your `TODO.md` had already flagged as `[CITATION NEEDED]` — your `FACTS.md` now resolves it as a hard no, not a pending citation. |
| ~~"Ibn Idhari"~~, ~~"2021 study"~~ | Same rule | Never made it past the placeholder text in the first place; confirmed absent from the new entry. |
| ~~"North Africa (Kairouan)"~~ (waypoint) | Same rule | **Removed** from the waypoint list — route is now Damascus → Córdoba, a single line, as your handoff doc specifies. |
| "Reused Roman and Visigothic columns and capitals" (old `technology` field, old `changedOnArrival` bullet 1) | **Not in FACTS.md.** FACTS.md confirms only the one marble capital's existence and current location — not that it (or anything else) is of *Roman or Visigothic origin*. This was my own unsupported addition from the first pass, not something your handoff doc told me to fix — I caught it doing this audit. | **Softened.** `technology` and `changedOnArrival` now only say a 9th-century marble capital was reused and is now in Madrid — no origin claim. |
| sourceQuote ("As you examine them, think about how the mosque's creators used geometry...") | This is the textbook editor's framing question, not the primary source | **Removed entirely**, per your instruction — no blockquote renders for this entry now (required a schema change, `sourceQuote` is now optional; see `CLAUDE.md`). |
| `sourceCitation` | FACTS.md citations section | **Finalized** (Task 4): brackets (`[Year]`, `[Editor(s)]`, `[edition]`, `[Publisher]`) replaced with the real values — 2017, the six named editors, 3rd ed., Bedford/St. Martin's — matching FACTS.md exactly. |

## Room 4 — Marco Polo / the yam (`mongol-yam`)

Full entry text supplied this pass.

| Claim | Support | Action |
|---|---|---|
| 1206: Temujin → Genghis Khan; Mongol written in Uyghur script; laws recorded; postal relay adopted | FACTS.md ¶1 | Kept. |
| Bukhara/Samarqand 1219–20; eastern Europe raids 1237–41; Baghdad 1258; Song surrender 1276; four khanates 1206–1368; Pax Mongolica | FACTS.md ¶2 | Kept. |
| "Largest land empire in history" (textbook's own phrase) | FACTS.md ¶3 | Kept, attributed to the textbook. |
| Yam/Lamb terminology, 25–30 miles/day, merchant lodging, Ögedei/1234, network ran Pacific–Anatolia, faulty arithmetic | FACTS.md ¶4 | Kept. |
| Polo bio: father/uncle merchants (not Polo himself called a merchant), reached Khubilai 1274/75, ~20 years, foreign official, captured by Genoa 1298, dictated to Rustichello, original lost, "self-puffery," *Il Milione* | FACTS.md ¶5 | Kept — body already uses the corrected framing ("father and uncle were merchants," "in custody" not "prison"). |
| Horse-post-station quote, 400 horses/25–30mi, 200,000 horses/10,000 villas, "greater excellence..." quote | FACTS.md ¶6 | Kept, final in-text citation `(Polo, 2016, pp. 403–404)` on the quote block (Task 4 of the final pass). The inline `(Polo, [Year], p. 404)` after the "greater excellence" quote in the body is gone — `handoff/content/entries/04-polo.body.md` doesn't carry it, so the body now matches that file verbatim. |
| ~~Doubled quote mark at the end of the sourceQuote~~ | — | **Fixed**: dropped the redundant inner quote marks around "horse-post-stations," since the blockquote already wraps the whole passage in quotes. |
| Carpini: Franciscan friar, sent 1245, returned 1247, "fresh horses quite frequently throughout the day" | FACTS.md ¶7 | Kept (body paraphrases "three or four times a day, later five or seven," matching FACTS.md's own phrasing of the body-text quote, not the footnote's "five or seven times daily" variant). |
| Paiza: only authorized pass-holders could use stations; Met's paiza, 'Phags-pa script, designed by Drogön Chögyal Phagpa for Khubilai | FACTS.md ¶8 | Kept. |
| ~~Gerege: decree plaque of Genghis Khan, Inner Mongolia Museum~~ | **Not in the final FACTS.md's Mongols section at all** | **Removed completely** (Task 2 of the final pass): the wall exhibit (image plane, both spotlights, caption, backing plate), the `images[]`/`supportingImage` entries, the `credits.json` entry, and the image file itself — all gone. Nothing else in this entry's `technology`/`changedOnArrival`/`plaque`/body ever named it, so no other text needed touching. Nothing renders at that wall spot; it's now plain wall with no light pool. |
| ~~"Karakorum"~~ (waypoint, caption) | FACTS.md: **"Do not use: 'Karakorum' as a waypoint"** | **Removed.** Waypoints are now Anatolia → Baghdad → Samarqand → Cambaluc (Khanbalik, today Beijing), all FACTS.md-confirmed places. |
| Corridor arch date range "1234–c. 1298 CE" → ~~now "1206–1368 CE"~~ | Your handoff doc's corridor text gives this exact range | **Changed** to match your `corridors-and-exit.md` verbatim. |
| Spellings: Khubilai, 'Phags-pa, Ögedei | FACTS.md's required spelling list | Checked — "Khubilai" used throughout (not "Kublai"), "'Phags-pa" and "Ögedei" match. "Abd ar-Rahman" and "Cambaluc (Khanbalik)" also checked in Room 3/corridor text. |
| `sourceCitation` | FACTS.md citations section | **Finalized** (Task 4): brackets (`[Year]`, `[edition]`, `[Publisher]`) replaced with the real values (2016, 8th ed., Cengage Learning), and the anthology's full title corrected to include "*: Vol. 1. To 1500*", matching FACTS.md exactly. |

## Corridors (all four, applied from `handoff/content/corridors-and-exit.md`)

Arch/waypoints/whereHeaded/whatConnects/whyGlobal text for all four corridors replaced verbatim with your text — not independently audited line-by-line since it's your own writing, not derived copy. I did check it against the forbidden-terms list above (none present) and against the waypoint-removal instructions (Bosporus, Kairouan, Karakorum all gone). Exit-corridor arch ("Four stops, one pattern...") was already exactly this text from the prior pass — no change needed.

## Reader Mode

Pulls the same `corridorIn`/entry fields as the 3D scene — no separate copy to audit. Confirmed Entry 3 no longer renders a blockquote there either (same `sourceQuote` optional guard).

## README

No `README.md` exists yet in this repo (noted in `CLAUDE.md` as Phase 6 scope) — nothing to audit.

## Exit room

Synthesis wall's first-stop sentence — ~~"Copper reached Ur across the Gulf, and a customer held the seller to account in writing."~~ — **changed** to "In Babylon, a copper merchant held his supplier to account in writing and claimed the right to reject bad ingots," matching `corridors-and-exit.md` and Entry 1's corrected `place`. Rest of the synthesis paragraph unchanged (already matched verbatim).

**Bibliography wall (Task 4 of the final pass):** all five citations (four entries + the Carpini supporting source) now read the final strings from `handoff/FACTS.md`'s citations section, verbatim, italics kept as `*...*` in the source data. Alphabetized ignoring a leading article: golden comb → Great Mosque → John of Plano Carpini → Letter from a Babylonian copper merchant → Polo. `"[Artifact]"`/`"[Photographs]"` kept, per FACTS.md's own instruction — those are APA format descriptions, not placeholders.

**Disclosed scope trim:** FACTS.md also asks for hanging indents on the bibliography wall. troika/drei's 3D `<Text>` has no native support for per-continuation-line indentation on word-wrapped (soft-wrapped) text — only `textIndent`, which applies to the first line after a *hard* newline, the opposite of what a hanging indent needs. A correct implementation would mean hand-rolling word-wrap and left-aligned multi-run text positioning for this one wall, diverging from every other wall's shared, centered `AutoSizedPanel` convention. Given the size of that lift against a same-day deadline, and that hanging indents are a print/DOM typographic convention with limited payoff on a 3D gallery wall, I left the bibliography wall centered without indents (alphabetization and the citation text itself are both done). Flagging here rather than silently dropping it, same as this project's other disclosed scope trims (see `FIXLOG.md`).

## Dead/unrendered field cleaned anyway

`corridorIn.captions` is not read by any component (`grep -rn "\.captions" src/` returns nothing — it's a leftover from an earlier corridor-content design that the newer arch/panel system replaced). It never appeared on the live site, so it wasn't a real violation, but Room 2 and Room 4's caption arrays still named "Solokha" and "Karakorum" — I cleaned those too, on the theory that dead text in the repo claiming things FACTS.md forbids is still worth fixing even if nobody sees it.

## Net result

Re-ran the same greps across `content/` and `src/` after every edit. Zero remaining instances of: the Bosporus, Kairouan, Karakorum, Byzantine glass/mosaic, Ibn Idhari, or the 2021 study, anywhere. "Solokha" has exactly one remaining occurrence, in `src/world/Scene.tsx` (`SOLOKHA_ENTRY_ID`/`isSolokha`) — an internal code identifier that gates a spotlight-intensity number, never rendered as text anywhere on the site. Left it as-is: renaming it would be a pure refactor outside this pass's scope, not a fact-audit fix, and it carries zero risk of ever surfacing the word to a visitor.

## TASK 1 pass (final handoff, Room 1 goes live)

Whole-word, repo-wide grep (`content/`, `src/`, `index.html`) for `Ur`, `cuneiform`, `Dilmun`, `Bahrain`, `Oman`, `Magan`, `tin`, `bronze`, `British Museum` run both before and after this pass's edits. Before: all nine terms' only hits were inside `content/entries/01-ea-nasir.md` (the old placeholder frontmatter/body) plus process docs (`PLAN.md`, `REVIEW.md`, `CLAUDE.md`, old `FIXLOG.md` entries — historical records, not rendered site content). After: zero hits anywhere in rendered site content. Room 1, Corridor 0, the Corridor 1 arch/whatConnects first sentence, and the exit-room synthesis wall's first-stop sentence are all updated — see the rows above.
