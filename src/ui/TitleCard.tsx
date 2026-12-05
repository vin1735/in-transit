import { Link } from 'react-router-dom'
import { useGameStore } from '../store/useGameStore'
import { siteConfig } from '../site.config'

export function TitleCard() {
  const hasEntered = useGameStore((s) => s.hasEntered)
  const setHasEntered = useGameStore((s) => s.setHasEntered)

  if (hasEntered) return null

  const handleEnter = () => {
    setHasEntered(true)
    window.dispatchEvent(new Event('intransit:enter'))
  }

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#0a0908] px-6 text-center text-[#e9e2d0]">
      <h1 className="font-[var(--font-display)] text-6xl tracking-wide">{siteConfig.title}</h1>
      <p className="mt-4 max-w-xl text-lg text-[#a89a7e]">{siteConfig.subtitle}</p>

      <button
        onClick={handleEnter}
        className="mt-10 rounded border border-[#c9a227] px-8 py-3 font-mono text-sm uppercase tracking-widest text-[#c9a227] hover:bg-[#c9a227] hover:text-[#0a0908]"
      >
        Enter the museum
      </button>

      <p className="mt-4 max-w-md font-mono text-xs text-[#a89a7e]">
        Walk up to a piece (W / ↑, ← → to turn), press <span className="text-[#c9a227]">E</span> to read it,
        or press <span className="text-[#c9a227]">&gt;</span> to skip ahead. H for help.
      </p>

      <Link to="/read" className="mt-6 font-mono text-xs text-[#c9a227] underline">
        Read as a timeline instead →
      </Link>
    </div>
  )
}
