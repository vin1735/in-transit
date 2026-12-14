import { Text } from '@react-three/drei'
import type { ExitRoomPanel } from './layout'
import { AutoSizedPanel, SDF_GLYPH_SIZE } from './AutoSizedPanel'
import type { TextLineSpec } from './textMetrics'
import { SYNTHESIS_TEXT, BIBLIOGRAPHY, CREDITS_LIST } from './exitRoomContent'
import { stripItalicMarkers } from '../lib/richText'

function wrapParagraph(text: string, fontSize: number, maxWidth: number): TextLineSpec[] {
  return text.split('\n\n').map((para) => ({ text: para, fontSize, maxWidth }))
}

function WallTextPanel({
  x,
  z,
  yaw,
  heading,
  lines,
}: {
  x: number
  z: number
  yaw: number
  heading: string
  lines: TextLineSpec[]
}) {
  const specs: TextLineSpec[] = [{ text: heading, fontSize: 0.16, maxWidth: 4 }, ...lines]
  return <AutoSizedPanel x={x} z={z} yaw={yaw} y={2.4} lines={specs} depth={0.05} />
}

/** The small readable marker near the exit-hall entrance — press E for the
 * "End of the exhibition" overlay with its two nav buttons (built in
 * ExhibitPanel.tsx, not a new overlay component). */
function EndMarker({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[0.8, 0.8, 0.06]} />
        <meshStandardMaterial color="#1c1712" emissive="#3a2d10" emissiveIntensity={0.6} />
      </mesh>
      <Text
        position={[0, 1.5, 0.04]}
        fontSize={0.14}
        color="#c9a227"
        anchorX="center"
        anchorY="middle"
        material-toneMapped={false}
        sdfGlyphSize={SDF_GLYPH_SIZE}
      >
        ◆
      </Text>
    </group>
  )
}

export function ExitRoom({ panels }: { panels: ExitRoomPanel[] }) {
  return (
    <>
      {panels.map((p) => {
        if (p.key === 'synthesis') {
          return (
            <WallTextPanel
              key={p.key}
              x={p.x}
              z={p.z}
              yaw={p.yaw}
              heading="What travelled"
              lines={wrapParagraph(SYNTHESIS_TEXT, 0.1, 4)}
            />
          )
        }
        if (p.key === 'bibliography') {
          return (
            <WallTextPanel
              key={p.key}
              x={p.x}
              z={p.z}
              yaw={p.yaw}
              heading="Bibliography"
              lines={BIBLIOGRAPHY.map((text) => ({
                text: stripItalicMarkers(text),
                fontSize: 0.075,
                maxWidth: 3.6,
              }))}
            />
          )
        }
        if (p.key === 'credits') {
          return (
            <WallTextPanel
              key={p.key}
              x={p.x}
              z={p.z}
              yaw={p.yaw}
              heading="Image credits"
              lines={CREDITS_LIST.map((text) => ({ text, fontSize: 0.08, maxWidth: 3.6 }))}
            />
          )
        }
        return <EndMarker key={p.key} x={p.x} z={p.z} yaw={p.yaw} />
      })}
    </>
  )
}
