import { z } from 'zod'

export const sourceTypeSchema = z.enum(['textual', 'material', 'visual', 'oral'])
export type SourceType = z.infer<typeof sourceTypeSchema>

export const entryStatusSchema = z.enum(['draft', 'final'])

export const imageSchema = z.object({
  file: z.string(),
  alt: z.string(),
  creditId: z.string(),
})

export const waypointSchema = z.object({
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
})

export const corridorInSchema = z.object({
  label: z.string(),
  waypoints: z.array(waypointSchema),
  captions: z.array(z.string()),
  // "The connection" — what the corridor teaches, read as an entry arch, then
  // three panels along the way. Optional so existing entries keep validating
  // while this content gets filled in one at a time.
  arch: z.string().optional(),
  whereHeaded: z.string().optional(),
  whatConnects: z.string().optional(),
  whyGlobal: z.string().optional(),
})

export const sourceQuoteSchema = z.object({
  text: z.string(),
  page: z.string(),
  // The APA in-text citation for this specific quote (e.g. "(Andrea & Overfield,
  // [Year], p. 107)"), shown alongside it — distinct from the full bibliography
  // citation in sourceCitation/sourcePages. Optional: not every quote has one yet.
  inText: z.string().optional(),
})

export const entryFrontmatterSchema = z.object({
  id: z.string(),
  order: z.number(),
  unit: z.string(),
  title: z.string(),
  // A short version of the title for "Next: ..." exit banners, which have
  // much less room than a doorway banner or an exhibit panel heading.
  shortTitle: z.string().optional(),
  dateLabel: z.string(),
  sortYear: z.number(),
  place: z.string(),
  coords: z.object({ lat: z.number(), lng: z.number() }),
  technology: z.string(),
  sourceTitle: z.string(),
  sourceType: sourceTypeSchema,
  sourceCitation: z.string(),
  sourcePages: z.string(),
  images: z.array(imageSchema).default([]),
  // Overrides the hero vitrine's museum-label text (normally the entry's own
  // title + date/sourceType) — for when images[0] is a supporting object, not
  // the primary source itself, so the plaque doesn't misattribute the two.
  heroLabel: z.string().optional(),
  // An additional image mounted as its own wall panel in the room, separate
  // from images[0] (the 3D hero vitrine) — e.g. a corroborating artifact or
  // slide image that isn't the primary source itself.
  supportingImage: imageSchema.optional(),
  plaque: z.string().optional(),
  changedOnArrival: z.array(z.string()).default([]),
  // Optional: a visual-source entry may have no quotable primary-source text
  // (the images ARE the source) — in that case no blockquote should render.
  sourceQuote: sourceQuoteSchema.optional(),
  corridorIn: corridorInSchema.optional(),
  status: entryStatusSchema,
  generated: z.array(z.string()).default([]),
})

export type EntryFrontmatter = z.infer<typeof entryFrontmatterSchema>

export interface Entry extends EntryFrontmatter {
  body: string
  wordCount: number
}
