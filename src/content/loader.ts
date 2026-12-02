import { parseFrontmatter } from './frontmatter'
import { entryFrontmatterSchema, type Entry } from './schema'

const rawEntryFiles = import.meta.glob('/content/entries/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function countWords(body: string): number {
  return body
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
}

function parseEntry(path: string, raw: string): Entry {
  const { data, content } = parseFrontmatter(raw)
  const result = entryFrontmatterSchema.safeParse(data)
  if (!result.success) {
    throw new Error(
      `Invalid frontmatter in ${path}:\n${result.error.issues
        .map((issue) => `  ${issue.path.join('.')}: ${issue.message}`)
        .join('\n')}`,
    )
  }
  const body = content.trim()
  return { ...result.data, body, wordCount: countWords(body) }
}

let cachedEntries: Entry[] | null = null

export function getEntries(): Entry[] {
  if (cachedEntries) return cachedEntries
  cachedEntries = Object.entries(rawEntryFiles)
    .map(([path, raw]) => parseEntry(path, raw))
    .sort((a, b) => a.sortYear - b.sortYear)
  return cachedEntries
}

export function getEntryById(id: string): Entry | undefined {
  return getEntries().find((entry) => entry.id === id)
}

export function getAdjacentEntries(id: string): { prev: Entry | null; next: Entry | null } {
  const entries = getEntries()
  const index = entries.findIndex((entry) => entry.id === id)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: index > 0 ? entries[index - 1] : null,
    next: index < entries.length - 1 ? entries[index + 1] : null,
  }
}
