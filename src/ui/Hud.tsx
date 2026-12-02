import { useGameStore } from '../store/useGameStore'
import { getEntryById } from '../content/loader'

export function Hud() {
  const nearbyExhibitId = useGameStore((s) => s.nearbyExhibitId)
  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const hasEntered = useGameStore((s) => s.hasEntered)

  if (!hasEntered || activeExhibitId) return null

  const entry = nearbyExhibitId ? getEntryById(nearbyExhibitId) : null

  return (
    <div className="pointer-events-none fixed bottom-10 left-1/2 z-30 -translate-x-1/2 flex flex-col items-center gap-2">
      {entry && (
        <div className="rounded border border-[#c9a227] bg-black/70 px-4 py-2 font-mono text-sm text-[#e9e2d0]">
          Press <span className="text-[#c9a227]">E</span> to read “{entry.title}”
        </div>
      )}
      <div className="rounded border border-[#4a4030] bg-black/60 px-3 py-1 font-mono text-xs text-[#a89a7e]">
        <span className="text-[#c9a227]">←</span> previous · <span className="text-[#c9a227]">→</span> next
      </div>
    </div>
  )
}
