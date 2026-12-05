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
})

export const entryFrontmatterSchema = z.object({
  id: z.string(),
  order: z.number(),
  unit: z.string(),
  title: z.string(),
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
  plaque: z.string().optional(),
  changedOnArrival: z.array(z.string()).default([]),
  sourceQuote: sourceQuoteSchema,
  corridorIn: corridorInSchema.optional(),
  status: entryStatusSchema,
  generated: z.array(z.string()).default([]),
})

export type EntryFrontmatter = z.infer<typeof entryFrontmatterSchema>

export interface Entry extends EntryFrontmatter {
  body: string
  wordCount: number
}
