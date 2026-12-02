import { load } from 'js-yaml'

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/

/**
 * Minimal YAML-frontmatter + body splitter. Deliberately not gray-matter:
 * gray-matter's default engine reaches for Node's Buffer, which doesn't
 * exist in the browser bundle — this runs in both the browser (content
 * loader) and Node (the check-content script) without a polyfill.
 */
export function parseFrontmatter(raw: string): { data: Record<string, unknown>; content: string } {
  const match = raw.match(FRONTMATTER_PATTERN)
  if (!match) return { data: {}, content: raw.trim() }
  const [, frontmatter, body] = match
  const data = (load(frontmatter) as Record<string, unknown> | undefined) ?? {}
  return { data, content: body.trim() }
}
