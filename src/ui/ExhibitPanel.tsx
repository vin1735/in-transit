import { Link } from 'react-router-dom'
import { useGameStore } from '../store/useGameStore'
import { getEntryById, getAdjacentEntries } from '../content/loader'
import { imageUrl } from '../lib/assetUrl'
import { getCredit } from '../content/credits'
import { renderItalics } from '../lib/richText'

const SOURCE_TYPE_LABEL: Record<string, string> = {
  textual: 'Textual',
  material: 'Material',
  visual: 'Visual',
  oral: 'Oral',
}

function CorridorPanelOverlay({
  title,
  text,
  isEndOfExhibition,
  onClose,
}: {
  title: string
  text: string
  isEndOfExhibition?: boolean
  onClose: () => void
}) {
  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="mx-auto max-w-2xl px-6 py-12 text-[#e9e2d0]">
        <button
          onClick={onClose}
          className="mb-8 rounded border border-[#4a4030] px-3 py-1.5 font-mono text-xs uppercase tracking-wide hover:bg-[#2b241c]"
        >
          Esc · Close
        </button>
        <p className="mb-2 font-mono text-xs uppercase tracking-wide text-[#c9a227]">
          {isEndOfExhibition ? 'In Transit' : 'The connection'}
        </p>
        <h1 className="mb-6 font-[var(--font-display)] text-3xl leading-tight">{title}</h1>
        <p className="text-[19px] leading-relaxed" style={{ fontFamily: 'var(--font-body)', maxWidth: '68ch' }}>
          {text}
        </p>
        {isEndOfExhibition && (
          <div className="mt-10 flex flex-wrap gap-4 font-mono text-sm">
            <button
              onClick={() => {
                window.location.hash = '/'
                window.location.reload()
              }}
              className="rounded border border-[#c9a227] px-4 py-2 text-[#c9a227] hover:bg-[#2b241c]"
            >
              Return to the entrance
            </button>
            <Link
              to="/read"
              className="rounded border border-[#4a4030] px-4 py-2 hover:bg-[#2b241c]"
              onClick={onClose}
            >
              Read as a timeline
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export function ExhibitPanel() {
  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const closeExhibit = useGameStore((s) => s.closeExhibit)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const activeCorridorPanel = useGameStore((s) => s.activeCorridorPanel)
  const closeCorridorPanel = useGameStore((s) => s.closeCorridorPanel)

  if (activeCorridorPanel) {
    return (
      <CorridorPanelOverlay
        title={activeCorridorPanel.title}
        text={activeCorridorPanel.text}
        isEndOfExhibition={activeCorridorPanel.isEndOfExhibition}
        onClose={closeCorridorPanel}
      />
    )
  }

  if (!activeExhibitId) return null
  const entry = getEntryById(activeExhibitId)
  if (!entry) return null
  const { prev, next } = getAdjacentEntries(activeExhibitId)

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={entry.title}
    >
      <div className="mx-auto max-w-3xl px-6 py-12 text-[#e9e2d0]">
        <button
          onClick={closeExhibit}
          className="mb-8 rounded border border-[#4a4030] px-3 py-1.5 font-mono text-xs uppercase tracking-wide hover:bg-[#2b241c]"
        >
          Esc · Close
        </button>

        <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wide text-[#c9a227]">
          <span className="rounded border border-[#c9a227] px-2 py-0.5">{entry.unit}</span>
          <span className="rounded border border-[#4a4030] px-2 py-0.5 text-[#a89a7e]">
            {SOURCE_TYPE_LABEL[entry.sourceType]}
          </span>
        </div>

        <h1 className="mb-1 font-[var(--font-display)] text-4xl leading-tight">{entry.title}</h1>
        <p className="mb-8 font-mono text-sm text-[#a89a7e]">
          {entry.dateLabel} · {entry.place}
        </p>

        {entry.images.length === 0 ? (
          <div className="mb-8 flex h-48 items-center justify-center rounded border border-dashed border-[#4a4030] text-sm text-[#a89a7e]">
            No image yet — see TODO.md
          </div>
        ) : (
          <div className="mb-8 space-y-4">
            {entry.images.map((image) => {
              const credit = getCredit(image.creditId)
              return (
                <figure key={image.file} className="m-0">
                  <img
                    src={imageUrl(image.file)}
                    alt={image.alt}
                    className="w-full rounded border border-[#4a4030]"
                  />
                  {credit && (
                    <figcaption className="mt-1.5 font-mono text-xs leading-relaxed text-[#a89a7e]">
                      {credit.label && <span className="text-[#c9a227]">{credit.label}: </span>}
                      {credit.title}. {credit.holder}. {credit.via}.
                    </figcaption>
                  )}
                </figure>
              )
            })}
          </div>
        )}

        {entry.sourceQuote && (
          <blockquote className="mb-8 border-l-2 border-[#c9a227] pl-4 italic text-[#e9e2d0]">
            “{entry.sourceQuote.text}”
            <footer className="mt-2 font-mono text-xs not-italic text-[#a89a7e]">
              {entry.sourceQuote.inText ?? `${entry.sourceTitle}, p. ${entry.sourceQuote.page}`}
            </footer>
          </blockquote>
        )}

        <div
          className="prose-exhibit space-y-5 text-[19px] leading-relaxed"
          style={{ fontFamily: 'var(--font-body)', maxWidth: '68ch' }}
        >
          {entry.body.split('\n\n').map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <p
          data-testid="citation"
          className="mt-10 border-t border-[#2b241c] pt-6 font-mono text-xs leading-relaxed text-[#a89a7e]"
        >
          {renderItalics(entry.sourceCitation)} {entry.sourcePages}
        </p>

        <div className="mt-8 flex items-center justify-between font-mono text-sm">
          <div>
            {prev ? (
              <button onClick={() => openExhibit(prev.id)} className="hover:text-[#c9a227]">
                ← {prev.title}
              </button>
            ) : (
              <span />
            )}
          </div>
          <div>
            {next ? (
              <button onClick={() => openExhibit(next.id)} className="hover:text-[#c9a227]">
                {next.title} →
              </button>
            ) : (
              <span />
            )}
          </div>
        </div>

        <div className="mt-6">
          <Link to={`/read/${entry.id}`} className="font-mono text-xs text-[#c9a227] underline">
            Read in Reader Mode →
          </Link>
        </div>
      </div>
    </div>
  )
}
