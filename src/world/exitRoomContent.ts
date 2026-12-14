import creditsData from '../../content/credits.json'

// Verbatim from handoff/content/corridors-and-exit.md's "Exit room" section —
// the user's own synthesis of the thesis, not derived/generated copy.
export const SYNTHESIS_TEXT =
  "Four stops, about three thousand years apart at the ends. In Babylon, a copper merchant held his supplier to account in writing and claimed the right to reject bad ingots. A Greek goldsmith worked for Scythian kings who executed one of their own for becoming Greek. Builders in Córdoba took old skills and Greek geometry and made a house of worship with no images at all. The Mongols turned horses, stations and passes into a network that ran from the Pacific to Anatolia.\n\nIn every case the technology moved. What people did with it was decided where it landed. That is my theme. A technology rarely travels unchanged. People adopt it, then bend it to fit their own needs."

// The APA citation strings from handoff/FACTS.md, in alphabetical order
// (ignoring a leading article) per the same file's own instruction. Bracketed
// placeholders ([Year], [edition], etc.) are left exactly as given — not ours
// to fill in.
export const BIBLIOGRAPHY: string[] = [
  'The golden comb with battle scene [Artifact]. ([Year]). In A. J. Andrea & J. H. Overfield (Eds.), The human record: Sources of global history ([edition] ed., pp. 102–107). [Publisher]. (Original work created ca. 400 BCE)',
  'Great Mosque of Córdoba, Spain, and Gate of Al Hakam II, detail [Photographs]. ([Year]). In [Editor(s)] (Ed.), Sources of world societies ([edition] ed., pp. 113–114). [Publisher]. (Original work built 785–987 CE)',
  'John of Plano Carpini. ([Year]). History of the Mongols. In A. J. Andrea & J. H. Overfield (Eds.), The human record: Sources of global history ([edition] ed., pp. 388–391). [Publisher]. (Original work written ca. 1247)',
  'Polo, M. ([Year]). The million: A description of the world (A. J. Andrea, Trans.). In A. J. Andrea & J. H. Overfield (Eds.), The human record: Sources of global history ([edition] ed., pp. 399–404). [Publisher]. (Original work published ca. 1298)',
]

interface CreditEntry {
  title: string
  holder: string
  via: string
}

const credits = creditsData as Record<string, CreditEntry>

export const CREDITS_LIST: string[] = Object.values(credits).map(
  (c) => `${c.title}. ${c.holder}. ${c.via}.`,
)

export const END_OF_EXHIBITION_TEXT =
  "You've reached the end of the walk. Four stops, one pattern: people chose what to take. The synthesis, bibliography, and image credits are on the walls around you."
