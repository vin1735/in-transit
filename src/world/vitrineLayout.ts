// Shared anchor positions for a wall-mounted hero vitrine (WallDisplay) and a
// supporting panel (SupportingPanel) — the SAME numbers used both to place
// the text/image meshes and to aim each object's spotlight at it, so the two
// can't drift apart. See spotlights.ts, which turns these into the actual
// spotlight definitions, and spotlights.test.ts, which checks the distance.
import type { Entry } from '../content/schema'
import { estimateLineBlock, type TextLineSpec } from './textMetrics'

const PLAQUE_PADDING = 0.08
const PLAQUE_LINE_GAP = 0.03
// = original single-line titleY (0.82) + half its line height (0.09 * 1.35 / 2)
const TITLE_TOP_Y = 0.8808
// The floor for every wall label's secondary/descriptive line (a vitrine's
// subtitle, a supporting panel's caption) — legible from ~3m walking
// distance, per direct feedback that the previous sizes (0.065/0.07) read as
// unreadable at that range. Nothing on a wall should go below this; the
// supporting-panel caption explicitly matches it rather than having its own
// smaller number.
export const VITRINE_CAPTION_FONT_SIZE = 0.08

export interface VitrineLayout {
  imageCenterY: number
  titleY: number
  subtitleY: number
  plaqueCenterY: number
  plaqueHeight: number
  titleSpec: TextLineSpec
  subtitleSpec: TextLineSpec
}

/** Hero vitrine (WallDisplay): the artwork/image sits at a fixed height; the
 * museum-label plaque below it grows downward from a fixed top edge (see the
 * comment history in Scene.tsx for why) — same math as before, just named
 * and exported so a spotlight can target `plaqueCenterY` directly instead of
 * a second hand-typed number. */
export function computeVitrineLayout(entry: Entry): VitrineLayout {
  const titleSpec: TextLineSpec = { text: entry.heroLabel ?? entry.title, fontSize: 0.09, maxWidth: 1.3 }
  const subtitleSpec: TextLineSpec = {
    text: entry.heroLabel ? entry.dateLabel : `${entry.dateLabel} · ${entry.sourceType.toUpperCase()}`,
    fontSize: VITRINE_CAPTION_FONT_SIZE,
    maxWidth: 1.3,
  }
  const titleHeight = estimateLineBlock(titleSpec).height
  const titleY = TITLE_TOP_Y - titleHeight / 2
  const subtitleHeight = estimateLineBlock(subtitleSpec).height
  const subtitleY = titleY - titleHeight / 2 - PLAQUE_LINE_GAP - subtitleHeight / 2
  const boxTop = TITLE_TOP_Y + PLAQUE_PADDING
  const boxBottom = subtitleY - subtitleHeight / 2 - PLAQUE_PADDING
  const plaqueHeight = boxTop - boxBottom
  const plaqueCenterY = (boxTop + boxBottom) / 2
  return { imageCenterY: 2, titleY, subtitleY, plaqueCenterY, plaqueHeight, titleSpec, subtitleSpec }
}

export interface SupportingPanelLayout {
  imageCenterY: number
  captionY: number
  captionSpec: TextLineSpec
  captionHeight: number
}

/** Supporting panel: the image sits at a fixed height; the caption plaque
 * hangs below it, sized to the caption's own (possibly wrapped) text. */
export function computeSupportingPanelLayout(captionText: string): SupportingPanelLayout {
  // Never smaller than the vitrine's own caption (subtitle) line — see
  // VITRINE_CAPTION_FONT_SIZE above.
  const captionSpec: TextLineSpec = { text: captionText, fontSize: VITRINE_CAPTION_FONT_SIZE, maxWidth: 1.1 }
  const captionHeight = estimateLineBlock(captionSpec).height
  const imageCenterY = 1.9
  const captionY = imageCenterY - 0.65 - captionHeight / 2 - 0.06
  return { imageCenterY, captionY, captionSpec, captionHeight }
}
