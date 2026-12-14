import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getEntries } from '../content/loader'
import { siteConfig } from '../site.config'
import { renderItalics } from '../lib/richText'

const SOURCE_TYPE_LABEL: Record<string, string> = {
  textual: 'Textual',
  material: 'Material',
  visual: 'Visual',
  oral: 'Oral',
}

export function ReaderMode() {
  const { id } = useParams()
  const entries = getEntries()

  useEffect(() => {
    if (!id) return
    const el = document.getElementById(id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [id])

  return (
    <div className="min-h-screen bg-[#0a0908] px-6 py-16 text-[#e9e2d0] print:bg-white print:text-black">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="font-mono text-xs text-[#c9a227] underline print:hidden">
          ← Back to the 3D museum
        </Link>

        <h1 className="mt-6 font-[var(--font-display)] text-5xl">{siteConfig.title}</h1>
        <p className="mt-3 text-lg text-[#a89a7e]">{siteConfig.subtitle}</p>
        <p className="mt-6 text-lg italic">{siteConfig.thesis}</p>

        <hr className="my-12 border-[#2b241c]" />

        {entries.map((entry) => (
          <div key={entry.id}>
            {entry.corridorIn?.whereHeaded && (
              <section className="mb-12 border-l-2 border-[#4a4030] pl-5">
                <p className="mb-3 font-mono text-xs uppercase tracking-wide text-[#c9a227]">
                  The connection
                </p>
                {entry.corridorIn.arch && (
                  <p className="mb-4 font-[var(--font-display)] text-xl text-[#e9e2d0]">
                    {entry.corridorIn.arch}
                  </p>
                )}
                <div
                  className="space-y-3 text-[17px] leading-relaxed text-[#c9b896]"
                  style={{ maxWidth: '68ch' }}
                >
                  <p>
                    <span className="font-mono text-xs uppercase text-[#a89a7e]">
                      Where we&rsquo;re headed —{' '}
                    </span>
                    {entry.corridorIn.whereHeaded}
                  </p>
                  {entry.corridorIn.whatConnects && (
                    <p>
                      <span className="font-mono text-xs uppercase text-[#a89a7e]">
                        What connects them —{' '}
                      </span>
                      {entry.corridorIn.whatConnects}
                    </p>
                  )}
                  {entry.corridorIn.whyGlobal && (
                    <p>
                      <span className="font-mono text-xs uppercase text-[#a89a7e]">
                        Why it&rsquo;s global —{' '}
                      </span>
                      {entry.corridorIn.whyGlobal}
                    </p>
                  )}
                </div>
              </section>
            )}
            <section id={entry.id} className="mb-16 scroll-mt-8">
              <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wide text-[#c9a227]">
                <span className="rounded border border-[#c9a227] px-2 py-0.5">{entry.unit}</span>
                <span className="rounded border border-[#4a4030] px-2 py-0.5 text-[#a89a7e]">
                  {SOURCE_TYPE_LABEL[entry.sourceType]}
                </span>
                {entry.status === 'draft' && (
                  <span className="rounded border border-red-700 px-2 py-0.5 text-red-400">Draft</span>
                )}
              </div>

              <h2 className="mb-1 font-[var(--font-display)] text-3xl">{entry.title}</h2>
              <p className="mb-6 font-mono text-sm text-[#a89a7e]">
                {entry.dateLabel} · {entry.place}
              </p>

              {entry.sourceQuote && (
                <blockquote className="mb-6 border-l-2 border-[#c9a227] pl-4 italic">
                  “{entry.sourceQuote.text}”
                  <footer className="mt-2 font-mono text-xs not-italic text-[#a89a7e]">
                    {entry.sourceQuote.inText ?? `${entry.sourceTitle}, p. ${entry.sourceQuote.page}`}
                  </footer>
                </blockquote>
              )}

              <div className="space-y-4 text-[19px] leading-relaxed" style={{ maxWidth: '68ch' }}>
                {entry.body.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <p className="mt-6 font-mono text-xs leading-relaxed text-[#a89a7e]">
                {renderItalics(entry.sourceCitation)} {entry.sourcePages}
              </p>

              <Link
                to={`/exhibit/${entry.id}`}
                className="mt-4 inline-block font-mono text-xs text-[#c9a227] underline print:hidden"
              >
                Walk to this exhibit →
              </Link>
            </section>
          </div>
        ))}
      </div>
    </div>
  )
}
