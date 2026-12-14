// Every spotlight that belongs to a placard, banner, or artwork, defined as
// data: {objectCenter, light params} pairs. Scene.tsx renders a <spotLight>
// directly from each assignment's own fields — objectCenter IS the
// target-position prop, not a separately-typed number that merely happens to
// match. If the object moves (vitrineLayout.ts's math changes), every
// spotlight aimed at it moves with it, by construction. spotlights.test.ts
// checks every assignment's target sits within 0.3 units of the center it
// claims to light — a regression guard against a future edit accidentally
// hand-typing a stale target instead of reusing the anchor.
import type { Entry } from '../content/schema'
import { computeVitrineLayout, computeSupportingPanelLayout } from './vitrineLayout'
import { getCredit } from '../content/credits'

export interface SpotlightAssignment {
  id: string
  /** Local position of the thing this light is lighting — also the light's target-position. */
  objectCenter: [number, number, number]
  lightPosition: [number, number, number]
  intensity: number
  distance: number
  angle: number
  penumbra: number
  castShadow?: boolean
}

const SOLOKHA_ENTRY_ID = 'scythian-comb'

/** The hero vitrine's artwork spotlight, plus a second light dedicated to
 * the museum-label plaque below it — two different objects, two lights,
 * each aimed at its own object's centre. */
export function vitrineSpotlights(entry: Entry): SpotlightAssignment[] {
  const layout = computeVitrineLayout(entry)
  const isSolokha = entry.id === SOLOKHA_ENTRY_ID
  return [
    {
      id: `${entry.id}-artwork`,
      objectCenter: [0, layout.imageCenterY, 0.1],
      lightPosition: [0, 4.6, 1.4],
      intensity: isSolokha ? 420 : 260,
      distance: 8,
      angle: 0.55,
      penumbra: 0.6,
      castShadow: isSolokha,
    },
    {
      id: `${entry.id}-plaque`,
      objectCenter: [0, layout.plaqueCenterY, 0.08],
      lightPosition: [0, layout.plaqueCenterY + 1.3, 1.1],
      intensity: 90,
      distance: 3.2,
      angle: 0.65,
      penumbra: 0.7,
    },
  ]
}

/** Supporting panel: the image and its caption plaque below it, same
 * one-light-per-object rule. */
export function supportingPanelSpotlights(entry: Entry): SpotlightAssignment[] | null {
  if (!entry.supportingImage) return null
  const credit = getCredit(entry.supportingImage.creditId)
  const captionText = credit?.title ?? entry.supportingImage.alt
  const layout = computeSupportingPanelLayout(captionText)
  return [
    {
      id: `${entry.id}-support-image`,
      objectCenter: [0, layout.imageCenterY, 0.01],
      lightPosition: [0, 3.6, 0.8],
      intensity: 180,
      distance: 6,
      angle: 0.5,
      penumbra: 0.6,
    },
    {
      id: `${entry.id}-support-caption`,
      objectCenter: [0, layout.captionY, 0.03],
      lightPosition: [0, layout.captionY + 1.0, 0.75],
      intensity: 55,
      distance: 2.6,
      angle: 0.65,
      penumbra: 0.7,
    },
  ]
}
