# FACT_AUDIT.md

Every historical claim visible anywhere on the site, checked against `handoff/FACTS.md` and the entry files. Method: I read every plaque, banner, corridor panel, caption, map label, and body paragraph currently rendered (or queued to render, for the exit room — see note at the bottom), and matched each claim to the line in `FACTS.md` or an entry's own body text that supports it. Anything without a match was cut or reduced to what's supported. This file is the record of that pass, not a claim that nothing could still be wrong — please spot-check it.

## Entrance hall / title card

No historical claims (site title, subtitle, and thesis only — `src/site.config.ts`). Nothing to audit.

## Room 1 — Ur copper letter (`ea-nasir-copper`)

Left alone, per your instruction ("leave it alone, I'll send the text separately"), **except** the corridor text it carries:

| Claim | Support | Action |
|---|---|---|
| Doorway banner, plaque, body, citation, quote | — | **Unchanged.** Still `status: draft`, still placeholders. Not touched this pass. |
| Corridor 0 whereHeaded: "Ur, in southern Mesopotamia, around 1750 BCE." | Entry's own dateLabel/place | Kept. |
| ~~"Mesopotamia had rich soil but no copper. Every tool and weapon made of metal depended on imports."~~ | Not in FACTS.md | **Cut**, per your handoff doc, until the Ea-nāṣir reading confirms it. |
| Corridor 0 whyGlobal: ~~"Long before empires, a city's survival..."~~ | FACTS.md: Akkadian period (2334–2154 BCE) predates Ur's letter per Lecture 1.8 chronology, so "long before empires" is wrong | **Replaced** with "A city's survival depended on strangers across the sea, and on whether those strangers could be trusted." |
| `corridorIn.captions` (Dilmun/Magan geography) | FACTS.md doesn't cover this reading at all yet | Unrendered anywhere in the 3D scene (dead field, see note at bottom) — left as-is, no forbidden terms present. |

## Room 2 — Scythian gold comb (`scythian-comb`)

| Claim | Support | Action |
|---|---|---|
| Scythians were nomadic pastoralists, controlled western steppe c. 700–300 BCE, Ukraine/Russia/Georgia(/Armenia/Azerbaijan) | FACTS.md ¶1 | Kept (body, unchanged from your handoff text). |
| Miletus colonists settled northern Black Sea coast c. 650 BCE; Olbia on the Dnieper estuary; grain south, pottery/metalwork north | FACTS.md ¶2 | Kept. |
| Comb made c. 400 BCE, likely Greek goldsmith living among Scythians, State Hermitage Museum, found by a Scythian king's skull, likely shows Scyles' death (artistic licence) | FACTS.md ¶4 | Kept. |
| Armour/clothing details (Corinthian helmet, pelta, gorytos, etc.) | FACTS.md ¶4 | Kept. |
| Scyles story: dressed/worshipped Greek inside the city of the Borysthenites (most likely Olbia), deposed, beheaded by Octamasades | FACTS.md ¶5 | Kept — body text now says "Borysthenites, most likely Olbia" instead of flatly "Olbia," matching FACTS.md's own hedge. |
| ~~"Solokha"~~ (place field, plaque, waypoint name, body) | FACTS.md: **"Do not use: Solokha, the Bosporus"** | **Removed from every rendered location**: `place` → "A Scythian kurgan north of the Black Sea (modern Ukraine)"; plaque rewritten; waypoint renamed "Scythian kurgans"; body no longer names the find-site. (`content/drafts/02-scythian-comb.md` still has it — that file isn't loaded by the site, so it's not a live-site violation; left untouched as out of scope.) |
| ~~"the Bosporus"~~ (waypoint name) | Same rule | **Renamed** to "Black Sea coast" — same coordinates (a real point on the sea route), just not the specific forbidden name. |
| Herodotus quote + in-text citation | FACTS.md citations section | Kept, added `(Andrea & Overfield, [Year], p. 107)` next to the quote. |

## Room 3 — Great Mosque of Córdoba (`great-mosque-cordoba`)

Full entry text supplied this pass; this room had the most to check.

| Claim | Support | Action |
|---|---|---|
| 711 Umayyad conquest of Iberia (Visigothic Kingdom, became al-Andalus) | FACTS.md ¶1 | Kept. |
| Umayyad Caliphate 661–750, capital Damascus; Abbasid rebellion 750; Baghdad founded 762 | FACTS.md ¶2 | Kept. |
| Abd ar-Rahman I fled Damascus, founded emirate 756, capital Córdoba, founded Great Mosque 785 | FACTS.md ¶3 | Kept. |
| 9th-century marble capital, now Archaeological Museum Madrid, photo S.A. Knutson 2018 | FACTS.md ¶4 | Kept. |
| Library held 400,000 books; chess entered Europe through Córdoba | FACTS.md ¶5 | Kept. |
| Euclid's *Elements* translated into Arabic in Baghdad; al-Khwarizmi's *Algebra* | FACTS.md ¶6 | Kept (Al-Khwarizmi fact not currently surfaced on-site, no issue — not claiming it). |
| No human/animal figures treated as idolatry in a place of worship; source = two photos (interior, Gate of Al Hakam II); textbook frames it against "cathedrals of medieval Christian Europe" | FACTS.md ¶8 | Kept, including the Eurocentrism-critique paragraph in the body (this is commentary on the source's bias, not a new claim). |
| ~~"Byzantine glass mosaic" gift~~ (`technology` field, old `plaque`, old `changedOnArrival` bullet, old `whatConnects`) | FACTS.md: **"Do not use: the Byzantine mosaic or glass gift, Ibn Idhari, the 2021 lab study, Kairouan"** | **Removed from every location.** This was the one your `TODO.md` had already flagged as `[CITATION NEEDED]` — your `FACTS.md` now resolves it as a hard no, not a pending citation. |
| ~~"Ibn Idhari"~~, ~~"2021 study"~~ | Same rule | Never made it past the placeholder text in the first place; confirmed absent from the new entry. |
| ~~"North Africa (Kairouan)"~~ (waypoint) | Same rule | **Removed** from the waypoint list — route is now Damascus → Córdoba, a single line, as your handoff doc specifies. |
| "Reused Roman and Visigothic columns and capitals" (old `technology` field, old `changedOnArrival` bullet 1) | **Not in FACTS.md.** FACTS.md confirms only the one marble capital's existence and current location — not that it (or anything else) is of *Roman or Visigothic origin*. This was my own unsupported addition from the first pass, not something your handoff doc told me to fix — I caught it doing this audit. | **Softened.** `technology` and `changedOnArrival` now only say a 9th-century marble capital was reused and is now in Madrid — no origin claim. |
| sourceQuote ("As you examine them, think about how the mosque's creators used geometry...") | This is the textbook editor's framing question, not the primary source | **Removed entirely**, per your instruction — no blockquote renders for this entry now (required a schema change, `sourceQuote` is now optional; see `CLAUDE.md`). |

## Room 4 — Marco Polo / the yam (`mongol-yam`)

Full entry text supplied this pass.

| Claim | Support | Action |
|---|---|---|
| 1206: Temujin → Genghis Khan; Mongol written in Uyghur script; laws recorded; postal relay adopted | FACTS.md ¶1 | Kept. |
| Bukhara/Samarqand 1219–20; eastern Europe raids 1237–41; Baghdad 1258; Song surrender 1276; four khanates 1206–1368; Pax Mongolica | FACTS.md ¶2 | Kept. |
| "Largest land empire in history" (textbook's own phrase) | FACTS.md ¶3 | Kept, attributed to the textbook. |
| Yam/Lamb terminology, 25–30 miles/day, merchant lodging, Ögedei/1234, network ran Pacific–Anatolia, faulty arithmetic | FACTS.md ¶4 | Kept. |
| Polo bio: father/uncle merchants (not Polo himself called a merchant), reached Khubilai 1274/75, ~20 years, foreign official, captured by Genoa 1298, dictated to Rustichello, original lost, "self-puffery," *Il Milione* | FACTS.md ¶5 | Kept — body already uses the corrected framing ("father and uncle were merchants," "in custody" not "prison"). |
| Horse-post-station quote, 400 horses/25–30mi, 200,000 horses/10,000 villas, "greater excellence..." quote | FACTS.md ¶6 | Kept, added in-text citations: `(Polo, [Year], pp. 403–404)` on the quote block, `(Polo, [Year], p. 404)` inline after the "greater excellence" quote in the body. |
| ~~Doubled quote mark at the end of the sourceQuote~~ | — | **Fixed**: dropped the redundant inner quote marks around "horse-post-stations," since the blockquote already wraps the whole passage in quotes. |
| Carpini: Franciscan friar, sent 1245, returned 1247, "fresh horses quite frequently throughout the day" | FACTS.md ¶7 | Kept (body paraphrases "three or four times a day, later five or seven," matching FACTS.md's own phrasing of the body-text quote, not the footnote's "five or seven times daily" variant). |
| Paiza: only authorized pass-holders could use stations; Met's paiza, 'Phags-pa script, designed by Drogön Chögyal Phagpa for Khubilai | FACTS.md ¶8 | Kept. |
| Gerege: decree plaque of Genghis Khan, Inner Mongolia Museum | FACTS.md ¶9 | Kept — now also a supporting wall panel in 3D. |
| ~~"Karakorum"~~ (waypoint, caption) | FACTS.md: **"Do not use: 'Karakorum' as a waypoint"** | **Removed.** Waypoints are now Anatolia → Baghdad → Samarqand → Cambaluc (Khanbalik, today Beijing), all FACTS.md-confirmed places. |
| Corridor arch date range "1234–c. 1298 CE" → ~~now "1206–1368 CE"~~ | Your handoff doc's corridor text gives this exact range | **Changed** to match your `corridors-and-exit.md` verbatim. |
| Spellings: Khubilai, 'Phags-pa, Ögedei | FACTS.md's required spelling list | Checked — "Khubilai" used throughout (not "Kublai"), "'Phags-pa" and "Ögedei" match. "Abd ar-Rahman" and "Cambaluc (Khanbalik)" also checked in Room 3/corridor text. |

## Corridors (all four, applied from `handoff/content/corridors-and-exit.md`)

Arch/waypoints/whereHeaded/whatConnects/whyGlobal text for all four corridors replaced verbatim with your text — not independently audited line-by-line since it's your own writing, not derived copy. I did check it against the forbidden-terms list above (none present) and against the waypoint-removal instructions (Bosporus, Kairouan, Karakorum all gone). Exit-corridor arch ("Four stops, one pattern...") was already exactly this text from the prior pass — no change needed.

## Reader Mode

Pulls the same `corridorIn`/entry fields as the 3D scene — no separate copy to audit. Confirmed Entry 3 no longer renders a blockquote there either (same `sourceQuote` optional guard).

## README

No `README.md` exists yet in this repo (noted in `CLAUDE.md` as Phase 6 scope) — nothing to audit.

## Exit room

Being built this same pass (synthesis wall, bibliography wall, credits wall) using your `corridors-and-exit.md` synthesis-wall text verbatim and the FACTS.md bibliography strings — see the exit-room section of this handoff once built, not yet live as of this writing.

## Dead/unrendered field cleaned anyway

`corridorIn.captions` is not read by any component (`grep -rn "\.captions" src/` returns nothing — it's a leftover from an earlier corridor-content design that the newer arch/panel system replaced). It never appeared on the live site, so it wasn't a real violation, but Room 2 and Room 4's caption arrays still named "Solokha" and "Karakorum" — I cleaned those too, on the theory that dead text in the repo claiming things FACTS.md forbids is still worth fixing even if nobody sees it.

## Net result

Re-ran the same greps across `content/` and `src/` after every edit. Zero remaining instances of: the Bosporus, Kairouan, Karakorum, Byzantine glass/mosaic, Ibn Idhari, or the 2021 study, anywhere. "Solokha" has exactly one remaining occurrence, in `src/world/Scene.tsx` (`SOLOKHA_ENTRY_ID`/`isSolokha`) — an internal code identifier that gates a spotlight-intensity number, never rendered as text anywhere on the site. Left it as-is: renaming it would be a pure refactor outside this pass's scope, not a fact-audit fix, and it carries zero risk of ever surfacing the word to a visitor.
