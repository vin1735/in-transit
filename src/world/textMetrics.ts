// A deliberately simple, analytic estimate of wrapped-text block size — not a
// pixel-perfect layout measurement. It's used to size opaque backing panels
// behind in-world <Text> so the panel always fits the content (the spec's
// "panel sizes to fit the text, not the other way round"), without wiring up
// troika's internal sync callbacks. Erring slightly large is fine; a cut-off
// line is not.
const AVG_CHAR_WIDTH_FACTOR = 0.56 // fraction of fontSize, average glyph advance for our serif/display faces
const LINE_HEIGHT_FACTOR = 1.35

export interface TextLineSpec {
  text: string
  fontSize: number
  maxWidth: number
}

/** One shared board size for every banner (doorway, exit/"Next:", corridor
 * arch) — see fitLinesToBoard's doc below for why they're all the same size.
 * Width is kept under the corridor's CLEAR opening: CORRIDOR_WIDTH is 4m
 * (layout.ts), but walls are 0.3m thick, so the actual gap between inner
 * wall faces is 3.7m — a board any wider than that physically clips into
 * the wall. 3.4m leaves a real margin instead of sitting right at the edge. */
export const BANNER_BOARD_SIZE = { width: 3.4, height: 1.3 }

export function estimateLineBlock(line: TextLineSpec): { width: number; height: number; numLines: number } {
  const charWidth = line.fontSize * AVG_CHAR_WIDTH_FACTOR
  const naturalWidth = line.text.length * charWidth
  const width = Math.min(line.maxWidth, Math.max(naturalWidth, charWidth * 3))
  const charsPerLine = Math.max(1, Math.floor(line.maxWidth / charWidth))
  const numLines = Math.max(1, Math.ceil(line.text.length / charsPerLine))
  const height = numLines * line.fontSize * LINE_HEIGHT_FACTOR
  return { width, height, numLines }
}

/** Stacks several text lines vertically and returns the panel size needed to contain all of them. */
export function estimatePanelSize(
  lines: TextLineSpec[],
  padding = 0.16,
  lineGap = 0.04,
): { width: number; height: number } {
  let width = 0
  let height = 0
  lines.forEach((line, i) => {
    const block = estimateLineBlock(line)
    width = Math.max(width, block.width)
    height += block.height + (i > 0 ? lineGap : 0)
  })
  return { width: width + padding * 2, height: height + padding * 2 }
}

/**
 * For the banner template specifically: a FIXED board size, with font sizes
 * shrunk together (keeping relative proportions) until the combined wrapped
 * line count fits a hard cap (default 3) — the reverse of estimatePanelSize's
 * grow-to-fit panels. Used for room/exit banners and the corridor arch, which
 * all share one board size; not used for corridor connection panels, which
 * still grow to fit (they were never implicated in the overlap bugs).
 */
export function fitLinesToBoard(
  lines: TextLineSpec[],
  boardWidth: number,
  maxTotalLines = 3,
  minScale = 0.5,
  padding = 0.16,
): TextLineSpec[] {
  const usableWidth = boardWidth - padding * 2
  let scale = 1
  for (;;) {
    const fitted = lines.map((line) => ({
      text: line.text,
      fontSize: line.fontSize * scale,
      maxWidth: usableWidth,
    }))
    const totalLines = fitted.reduce((sum, line) => sum + estimateLineBlock(line).numLines, 0)
    if (totalLines <= maxTotalLines || scale <= minScale) return fitted
    scale -= 0.05
  }
}
