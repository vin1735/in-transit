import { useMemo } from 'react'
import { Text } from '@react-three/drei'
import { estimatePanelSize, type TextLineSpec } from './textMetrics'

export const SDF_GLYPH_SIZE = 128 // crisper than drei's default (64), worth it for headline-sized panel text

/** A panel whose backing plate is sized to fit its (possibly multi-line) text,
 * instead of a fixed box the text can overflow. Shared by room banners and
 * corridor signage. */
export function AutoSizedPanel({
  x,
  z,
  yaw,
  y,
  lines,
  depth = 0.06,
  highlighted = false,
}: {
  x: number
  z: number
  yaw: number
  y: number
  lines: TextLineSpec[]
  depth?: number
  highlighted?: boolean
}) {
  const { width, height } = useMemo(() => estimatePanelSize(lines), [lines])
  let cursorY = height / 2 - 0.16 / 2 // start near the top, inside the padding

  return (
    <group position={[x, y, z]} rotation={[0, yaw, 0]}>
      <mesh>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          color={highlighted ? '#2e2415' : '#1c1712'}
          emissive={highlighted ? '#3a2d10' : '#000000'}
          emissiveIntensity={highlighted ? 1 : 0}
        />
      </mesh>
      {lines.map((line, i) => {
        const lineHeight = line.fontSize * 1.35
        const thisY = cursorY - lineHeight / 2
        cursorY -= lineHeight + 0.02
        return (
          <Text
            key={i}
            position={[0, thisY, depth / 2 + 0.01]}
            fontSize={line.fontSize}
            color={i === 0 ? '#c9a227' : i === 1 ? '#f3ebdd' : '#c9b896'}
            anchorX="center"
            anchorY="middle"
            maxWidth={line.maxWidth}
            material-toneMapped={false}
            sdfGlyphSize={SDF_GLYPH_SIZE}
          >
            {line.text}
          </Text>
        )
      })}
    </group>
  )
}
