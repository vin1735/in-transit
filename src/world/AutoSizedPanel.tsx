import { useMemo } from 'react'
import { Text } from '@react-three/drei'
import { estimateLineBlock, estimatePanelSize, fitLinesToBoard, type TextLineSpec } from './textMetrics'

export const SDF_GLYPH_SIZE = 128 // crisper than drei's default (64), worth it for headline-sized panel text

/** A panel whose backing plate is sized to fit its (possibly multi-line) text,
 * instead of a fixed box the text can overflow. Shared by room banners and
 * corridor signage.
 *
 * Pass `fixedSize` to flip this to the banner template instead: one fixed
 * board size, shared by every banner, with font sizes shrunk together (down
 * to a floor) until the text wraps to at most 3 lines — rather than the panel
 * growing to fit the text. Two banners positioned close together (the
 * previous room's exit banner and the next corridor's arch, say) both being
 * the same fixed size is what keeps them from visually overlapping down a
 * hallway the way differently-sized auto-grown panels could. */
export function AutoSizedPanel({
  x,
  z,
  yaw,
  y,
  lines,
  depth = 0.06,
  highlighted = false,
  fixedSize,
}: {
  x: number
  z: number
  yaw: number
  y: number
  lines: TextLineSpec[]
  depth?: number
  highlighted?: boolean
  fixedSize?: { width: number; height: number }
}) {
  const grown = useMemo(() => estimatePanelSize(lines), [lines])
  const fitted = useMemo(
    () => (fixedSize ? fitLinesToBoard(lines, fixedSize.width) : lines),
    [lines, fixedSize],
  )
  const { width, height } = fixedSize ?? grown
  const renderLines = fixedSize ? fitted : lines
  // Fixed-size boards center their (now-shrunk) content vertically, since a
  // short "Next: ..." line in the same board as a 3-line doorway banner
  // shouldn't look pinned to the top with empty space below. Grow-to-fit
  // panels keep the original top-anchored behavior — they're always full.
  const contentHeight = fixedSize
    ? renderLines.reduce((sum, line, i) => sum + estimateLineBlock(line).height + (i > 0 ? 0.02 : 0), 0)
    : height - 0.16
  let cursorY = contentHeight / 2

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
      {renderLines.map((line, i) => {
        // Use the same (possibly multi-line, wrapped) block height the backing
        // plate was sized from — not a flat one-line assumption — so a line
        // that wraps doesn't push the next line's position into its own text.
        const blockHeight = estimateLineBlock(line).height
        const thisY = cursorY - blockHeight / 2
        cursorY -= blockHeight + 0.02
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
