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

export function estimateLineBlock(line: TextLineSpec): { width: number; height: number } {
  const charWidth = line.fontSize * AVG_CHAR_WIDTH_FACTOR
  const naturalWidth = line.text.length * charWidth
  const width = Math.min(line.maxWidth, Math.max(naturalWidth, charWidth * 3))
  const charsPerLine = Math.max(1, Math.floor(line.maxWidth / charWidth))
  const numLines = Math.max(1, Math.ceil(line.text.length / charsPerLine))
  const height = numLines * line.fontSize * LINE_HEIGHT_FACTOR
  return { width, height }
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
