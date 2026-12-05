import { useGameStore } from '../store/useGameStore'

const CONTROLS: [string, string][] = [
  ['W / ↑', 'Walk forward'],
  ['S / ↓', 'Walk back'],
  ['← / →', 'Turn left / right'],
  ['A / D', 'Strafe left / right'],
  ['Mouse', 'Look around (click to lock the pointer)'],
  ['Shift', 'Walk faster'],
  ['E or Enter', 'Read the artifact or panel you’re facing'],
  ['> or .', 'Skip ahead to the next artifact (glides the corridor, pausing at each connection panel)'],
  ['< or ,', 'Skip back to the previous artifact'],
  ['Esc', 'Close the panel, or release the mouse'],
  ['M', 'Toggle the minimap'],
  ['H or ?', 'Toggle this help overlay'],
]

export function HelpOverlay() {
  const open = useGameStore((s) => s.helpOpen)
  const toggleHelp = useGameStore((s) => s.toggleHelp)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 px-6">
      <div className="w-full max-w-md rounded border border-[#4a4030] bg-[#120f0c] p-6 text-[#e9e2d0]">
        <h2 className="mb-4 font-[var(--font-display)] text-2xl">Controls</h2>
        <table className="w-full font-mono text-sm">
          <tbody>
            {CONTROLS.map(([key, action]) => (
              <tr key={key} className="border-t border-[#2b241c]">
                <td className="py-1.5 pr-4 text-[#c9a227]">{key}</td>
                <td className="py-1.5 text-[#a89a7e]">{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          onClick={toggleHelp}
          className="mt-5 rounded border border-[#4a4030] px-3 py-1.5 font-mono text-xs uppercase tracking-wide hover:bg-[#2b241c]"
        >
          Close
        </button>
      </div>
    </div>
  )
}
