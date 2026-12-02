import { describe, expect, it } from 'vitest'
import { entryFrontmatterSchema } from './schema'

const validFrontmatter = {
  id: 'test-entry',
  order: 1,
  unit: 'Unit 2 – Land of Two Rivers',
  title: 'Test Entry',
  dateLabel: 'c. 1000 BCE',
  sortYear: -1000,
  place: 'Nowhere',
  coords: { lat: 0, lng: 0 },
  technology: 'Something',
  sourceTitle: 'Some Source',
  sourceType: 'textual',
  sourceCitation: 'Author. Title. Year.',
  sourcePages: 'p. 1',
  sourceQuote: { text: 'A quote.', page: '1' },
  status: 'draft',
}

describe('entryFrontmatterSchema', () => {
  it('accepts valid frontmatter and defaults optional arrays', () => {
    const result = entryFrontmatterSchema.parse(validFrontmatter)
    expect(result.images).toEqual([])
    expect(result.changedOnArrival).toEqual([])
    expect(result.generated).toEqual([])
  })

  it('rejects an invalid sourceType', () => {
    const result = entryFrontmatterSchema.safeParse({ ...validFrontmatter, sourceType: 'audio' })
    expect(result.success).toBe(false)
  })

  it('rejects frontmatter missing required fields', () => {
    const rest: Record<string, unknown> = { ...validFrontmatter }
    delete rest.title
    const result = entryFrontmatterSchema.safeParse(rest)
    expect(result.success).toBe(false)
  })
})
