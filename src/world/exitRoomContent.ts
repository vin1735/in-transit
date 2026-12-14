import creditsData from '../../content/credits.json'

// Verbatim from handoff/content/corridors-and-exit.md's "Exit room" section —
// the user's own synthesis of the thesis, not derived/generated copy.
export const SYNTHESIS_TEXT =
  "Four stops, about three thousand years apart at the ends. In Babylon, a copper merchant held his supplier to account in writing and claimed the right to reject bad ingots. A Greek goldsmith worked for Scythian kings who executed one of their own for becoming Greek. Builders in Córdoba took old skills and Greek geometry and made a house of worship with no images at all. The Mongols turned horses, stations and passes into a network that ran from the Pacific to Anatolia.\n\nIn every case the technology moved. What people did with it was decided where it landed. That is my theme. A technology rarely travels unchanged. People adopt it, then bend it to fit their own needs."

// The final APA citation strings from handoff/FACTS.md, verbatim (italics
// kept as `*...*` markdown — stripped only where rendered on the 3D wall,
// which has no real italics; see ExitRoom.tsx), in alphabetical order
// (ignoring a leading article) per the same file's own instruction.
export const BIBLIOGRAPHY: string[] = [
  'The golden comb with battle scene [Artifact]. (2016). In A. J. Andrea & J. H. Overfield (Eds.), *The human record: Sources of global history: Vol. 1. To 1500* (8th ed., pp. 102–107). Cengage Learning. (Original work created ca. 400 BCE)',
  "Great Mosque of Córdoba, Spain, and Gate of Al Hakam II, detail [Photographs]. (2017). In M. E. Wiesner-Hanks, P. B. Ebrey, R. B. Beck, J. Davila, C. H. Crowston, & J. P. McKay (Eds.), *Sources of world societies: Vol. 1. To 1600* (3rd ed., pp. 113–114). Bedford/St. Martin's. (Original work built 785–987 CE)",
  'John of Plano Carpini. (2016). History of the Mongols. In A. J. Andrea & J. H. Overfield (Eds.), *The human record: Sources of global history: Vol. 1. To 1500* (8th ed., pp. 388–391). Cengage Learning. (Original work written ca. 1247)',
  "Letter from a Babylonian copper merchant (L. Oppenheim, Trans.). (2017). In M. E. Wiesner-Hanks, P. B. Ebrey, R. B. Beck, J. Davila, C. H. Crowston, & J. P. McKay (Eds.), *Sources of world societies: Vol. 1. To 1600* (3rd ed., pp. 24–25). Bedford/St. Martin's. (Original work written ca. 1750 BCE)",
  'Polo, M. (2016). The million: A description of the world (A. J. Andrea, Trans.). In A. J. Andrea & J. H. Overfield (Eds.), *The human record: Sources of global history: Vol. 1. To 1500* (8th ed., pp. 399–404). Cengage Learning. (Original work published ca. 1298)',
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
