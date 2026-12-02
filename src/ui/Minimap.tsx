import { useGameStore } from '../store/useGameStore'
import { museumLayout } from '../world/museum'

const SIZE = 180
const PADDING = 12

export function Minimap() {
  const open = useGameStore((s) => s.minimapOpen)
  const player = useGameStore((s) => s.playerPosition)

  if (!open) return null

  const { bounds, exhibits, floorSpans } = museumLayout
  const worldW = bounds.xMax - bounds.xMin || 1
  const worldH = bounds.zMax - bounds.zMin || 1
  const scale = Math.min((SIZE - PADDING * 2) / worldW, (SIZE - PADDING * 2) / worldH)

  const toSvg = (x: number, z: number) => ({
    x: PADDING + (x - bounds.xMin) * scale,
    y: PADDING + (z - bounds.zMin) * scale,
  })

  const playerSvg = toSvg(player.x, player.z)

  return (
    <div className="fixed right-4 top-4 z-30 rounded border border-[#4a4030] bg-black/70 p-2">
      <svg width={SIZE} height={SIZE}>
        {floorSpans.map((span, i) => {
          const a = toSvg(span.xMin, span.zMin)
          const b = toSvg(span.xMax, span.zMax)
          return (
            <rect
              key={i}
              x={Math.min(a.x, b.x)}
              y={Math.min(a.y, b.y)}
              width={Math.abs(b.x - a.x)}
              height={Math.abs(b.y - a.y)}
              fill="#2b241c"
              stroke="#4a4030"
              strokeWidth={0.5}
            />
          )
        })}
        {exhibits.map((ex) => {
          const p = toSvg(ex.x, ex.z)
          return <circle key={ex.entryId} cx={p.x} cy={p.y} r={3} fill="#c9a227" />
        })}
        <g transform={`translate(${playerSvg.x}, ${playerSvg.y}) rotate(${(-player.yaw * 180) / Math.PI})`}>
          <polygon points="0,-6 4,5 -4,5" fill="#e9e2d0" />
        </g>
      </svg>
      <p className="mt-1 text-center font-mono text-[10px] text-[#a89a7e]">M · minimap</p>
    </div>
  )
}
