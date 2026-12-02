import { describe, expect, it } from 'vitest'
import { getEntries, getEntryById, getAdjacentEntries } from './loader'

describe('content loader', () => {
  it('loads all entry markdown files and sorts by sortYear', () => {
    const entries = getEntries()
    expect(entries.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < entries.length; i++) {
      expect(entries[i].sortYear).toBeGreaterThanOrEqual(entries[i - 1].sortYear)
    }
  })

  it('finds the Scythian comb entry with real (non-placeholder) content', () => {
    const entry = getEntryById('scythian-comb')
    expect(entry).toBeDefined()
    expect(entry?.status).toBe('final')
    expect(entry?.wordCount).toBeGreaterThanOrEqual(500)
    expect(entry?.unit).toContain('Unit 3')
  })

  it('reports every required unit present', () => {
    const entries = getEntries()
    for (const unit of ['Unit 2', 'Unit 3', 'Unit 4']) {
      expect(entries.some((e) => e.unit.startsWith(unit))).toBe(true)
    }
  })

  it('returns adjacent entries in sortYear order', () => {
    const entries = getEntries()
    const { next } = getAdjacentEntries(entries[0].id)
    expect(next?.id).toBe(entries[1].id)
  })
})
