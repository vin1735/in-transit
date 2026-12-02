import { useGameStore } from '../store/useGameStore'
import { getEntryById } from '../content/loader'

export function Hud() {
  const nearbyExhibitId = useGameStore((s) => s.nearbyExhibitId)
  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const hasEntered = useGameStore((s) => s.hasEntered)

  if (!hasEntered || activeExhibitId || !nearbyExhibitId) return null
  const entry = getEntryById(nearbyExhibitId)
  if (!entry) return null

  return (
    <div className="pointer-events-none fixed bottom-10 left-1/2 z-30 -translate-x-1/2 rounded border border-[#c9a227] bg-black/70 px-4 py-2 font-mono text-sm text-[#e9e2d0]">
      Press <span className="text-[#c9a227]">E</span> to read “{entry.title}”
    </div>
  )
}
