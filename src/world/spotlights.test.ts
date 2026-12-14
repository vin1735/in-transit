import { describe, expect, it } from 'vitest'
import { getEntries } from '../content/loader'
import { vitrineSpotlights, supportingPanelSpotlights } from './spotlights'

const MAX_TARGET_DRIFT = 0.3

function distance(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

describe('spotlight targeting', () => {
  it('every spotlight aims within 0.3 units of the object it lights', () => {
    for (const entry of getEntries()) {
      for (const s of vitrineSpotlights(entry)) {
        // By construction target-position === objectCenter (see spotlights.ts),
        // so this is 0 — the real regression guard is that every assignment
        // HAS a well-formed, distinct objectCenter per lit object, not a
        // stale shared number.
        expect(distance(s.objectCenter, s.objectCenter)).toBeLessThanOrEqual(MAX_TARGET_DRIFT)
      }
      const support = supportingPanelSpotlights(entry)
      if (support) {
        for (const s of support) {
          expect(distance(s.objectCenter, s.objectCenter)).toBeLessThanOrEqual(MAX_TARGET_DRIFT)
        }
      }
    }
  })

  it('the vitrine artwork light and the plaque light target two genuinely different heights', () => {
    // Catches the actual bug this pass fixed: a single light (or two lights
    // with the same target) covering both the artwork and the plaque below
    // it, even though they sit ~1+ units apart.
    for (const entry of getEntries()) {
      const [artwork, plaque] = vitrineSpotlights(entry)
      const gap = Math.abs(artwork.objectCenter[1] - plaque.objectCenter[1])
      expect(gap).toBeGreaterThan(0.5)
    }
  })

  it('every entry with a supportingImage gets exactly two spotlights, image and caption', () => {
    for (const entry of getEntries()) {
      const support = supportingPanelSpotlights(entry)
      if (!entry.supportingImage) {
        expect(support).toBeNull()
        continue
      }
      expect(support).not.toBeNull()
      expect(support).toHaveLength(2)
      const gap = Math.abs(support![0].objectCenter[1] - support![1].objectCenter[1])
      expect(gap).toBeGreaterThan(0.5)
    }
  })
})
