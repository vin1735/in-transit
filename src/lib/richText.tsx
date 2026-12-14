import { Fragment } from 'react'

/** Renders `*italic*` spans (our citation strings' own markdown convention,
 * e.g. FACTS.md's `*Sources of world societies*`) as real <em> text. Plain
 * text with no asterisks passes through unchanged. */
export function renderItalics(text: string): React.ReactNode {
  const parts = text.split(/(\*[^*]+\*)/g)
  return parts.map((part, i) =>
    part.startsWith('*') && part.endsWith('*') && part.length > 1 ? (
      <em key={i}>{part.slice(1, -1)}</em>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/** Strips `*italic*` markers back to plain text — for surfaces (3D world
 * text) that can't render real italics. */
export function stripItalicMarkers(text: string): string {
  return text.replace(/\*([^*]+)\*/g, '$1')
}
