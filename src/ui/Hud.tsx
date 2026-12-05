import { useEffect, useState } from 'react'
import { useGameStore } from '../store/useGameStore'
import { getEntryById } from '../content/loader'

const ARROW_HINT_WINDOW_MS = 3000

export function Hud() {
  const nearbyExhibitId = useGameStore((s) => s.nearbyExhibitId)
  const nearbyCorridorPanel = useGameStore((s) => s.nearbyCorridorPanel)
  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const activeCorridorPanel = useGameStore((s) => s.activeCorridorPanel)
  const hasEntered = useGameStore((s) => s.hasEntered)
  const arrowPulseAt = useGameStore((s) => s.arrowPulseAt)
  const [showArrowHint, setShowArrowHint] = useState(false)

  useEffect(() => {
    if (arrowPulseAt === null) return
    setShowArrowHint(true)
    const timer = setTimeout(() => setShowArrowHint(false), ARROW_HINT_WINDOW_MS)
    return () => clearTimeout(timer)
  }, [arrowPulseAt])

  if (!hasEntered || activeExhibitId || activeCorridorPanel) return null

  const entry = nearbyExhibitId ? getEntryById(nearbyExhibitId) : null

  return (
    <div className="pointer-events-none fixed bottom-10 left-1/2 z-30 -translate-x-1/2 flex flex-col items-center gap-2">
      {entry && (
        <div className="rounded border border-[#c9a227] bg-black/70 px-4 py-2 font-mono text-sm text-[#e9e2d0]">
          Press <span className="text-[#c9a227]">E</span> to read “{entry.title}”
        </div>
      )}
      {!entry && nearbyCorridorPanel && (
        <div className="rounded border border-[#c9a227] bg-black/70 px-4 py-2 font-mono text-sm text-[#e9e2d0]">
          Press <span className="text-[#c9a227]">E</span> to read “{nearbyCorridorPanel.title}”
        </div>
      )}
      {showArrowHint && (
        <div className="rounded border border-[#c9a227] bg-black/70 px-4 py-2 font-mono text-sm text-[#c9a227]">
          Follow the yellow arrows
        </div>
      )}
      <div className="rounded border border-[#4a4030] bg-black/60 px-3 py-1 font-mono text-xs text-[#a89a7e]">
        <span className="text-[#c9a227]">↑↓</span> walk · <span className="text-[#c9a227]">←→</span> turn ·{' '}
        <span className="text-[#c9a227]">E</span> read · <span className="text-[#c9a227]">&lt; &gt;</span> skip
      </div>
    </div>
  )
}
