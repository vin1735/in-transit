import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Text, useTexture } from '@react-three/drei'
import { museumLayout } from './museum'
import { useGameStore } from '../store/useGameStore'
import { getEntryById } from '../content/loader'
import { imageUrl } from '../lib/assetUrl'
import { estimateLineBlock, type TextLineSpec } from './textMetrics'
import { AutoSizedPanel, SDF_GLYPH_SIZE } from './AutoSizedPanel'
import { Corridor } from './Corridor'

const SOLOKHA_ENTRY_ID = 'scythian-comb'
const ARROW_PULSE_WINDOW = 3000 // ms — matches the spec's "brighten for 3s after a panel closes"

function Floor() {
  return (
    <>
      {museumLayout.floorSpans.map((span, i) => (
        <mesh
          key={i}
          position={[(span.xMin + span.xMax) / 2, -0.05, (span.zMin + span.zMax) / 2]}
          receiveShadow
        >
          <boxGeometry args={[span.xMax - span.xMin, 0.1, span.zMax - span.zMin]} />
          <meshStandardMaterial color="#3a3025" roughness={0.9} />
        </mesh>
      ))}
    </>
  )
}

function Walls() {
  return (
    <>
      {museumLayout.walls.map((wall) => (
        <mesh key={wall.id} position={[wall.x, wall.height / 2, wall.z]} castShadow receiveShadow>
          <boxGeometry args={[wall.hx * 2, wall.height, wall.hz * 2]} />
          <meshStandardMaterial color="#4a3f30" roughness={0.95} />
        </mesh>
      ))}
    </>
  )
}

// Alt text has no visual role in 3D — the DOM exhibit panel (src/ui/ExhibitPanel.tsx)
// renders the same image with real alt text for screen readers.
function DisplayImage({ file }: { file: string }) {
  const texture = useTexture(imageUrl(file))
  texture.colorSpace = THREE.SRGBColorSpace
  return (
    <mesh position={[0, 2, 0.02]}>
      <planeGeometry args={[1.7, 2.1]} />
      <meshStandardMaterial map={texture} roughness={0.6} />
    </mesh>
  )
}

/** A wall-mounted display case — a recessed frame with the artifact behind glass,
 * spotlit, like a painting or relic in an actual museum. */
function WallDisplay({ entryId, x, z, yaw }: { entryId: string; x: number; z: number; yaw: number }) {
  const entry = getEntryById(entryId)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const isSolokha = entryId === SOLOKHA_ENTRY_ID
  const hasImage = !!entry?.images.length

  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      {/* Backing frame, flush against the wall behind it */}
      <mesh position={[0, 2, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 2.6, 0.12]} />
        <meshStandardMaterial color="#120d08" roughness={0.8} />
      </mesh>
      {/* The artifact — a real image once one's sourced, a clearly-labelled placeholder until then */}
      {hasImage ? (
        <DisplayImage file={entry!.images[0].file} />
      ) : (
        <>
          <mesh position={[0, 2, 0.02]} onClick={() => openExhibit(entryId)}>
            <boxGeometry args={[1.7, 2.1, 0.04]} />
            <meshStandardMaterial color={isSolokha ? '#3a2e1c' : '#332a1c'} roughness={0.5} />
          </mesh>
          <Text
            position={[0, 2, 0.05]}
            fontSize={0.09}
            color="#8a7a5c"
            anchorX="center"
            anchorY="middle"
            material-toneMapped={false}
            sdfGlyphSize={SDF_GLYPH_SIZE}
          >
            IMAGE PENDING
          </Text>
        </>
      )}
      {/* Glass pane in front of the case */}
      <mesh position={[0, 2, 0.11]} onClick={() => openExhibit(entryId)}>
        <boxGeometry args={[1.9, 2.3, 0.02]} />
        <meshPhysicalMaterial
          color="#c9a227"
          transparent
          opacity={0.1}
          roughness={0.03}
          transmission={0.95}
          thickness={0.05}
        />
      </mesh>
      {/* Gallery spotlight, angled down onto the case from the front. Intensities are
          calibrated for three.js's physical (candela) light units, not the old
          non-physical scale — small numbers here read as nearly dark. */}
      <spotLight
        position={[0, 4.6, 1.4]}
        target-position={[0, 2, 0.1]}
        angle={0.55}
        penumbra={0.6}
        intensity={isSolokha ? 420 : 260}
        distance={8}
        color="#f4d27a"
        castShadow={isSolokha}
      />
      {/* Museum-label plaque below the case. Backing plate and the subtitle's
          position both grow from the title's actual (possibly wrapped) block
          height, instead of fixed offsets — a long title that wraps to two
          lines no longer collides with the subtitle sitting below it. */}
      {entry &&
        (() => {
          const plaquePadding = 0.08
          const plaqueLineGap = 0.03
          const titleSpec: TextLineSpec = { text: entry.title, fontSize: 0.09, maxWidth: 1.3 }
          const subtitleSpec: TextLineSpec = {
            text: `${entry.dateLabel} · ${entry.sourceType.toUpperCase()}`,
            fontSize: 0.065,
            maxWidth: 1.3,
          }
          const titleHeight = estimateLineBlock(titleSpec).height
          const subtitleHeight = estimateLineBlock(subtitleSpec).height
          // The glass pane in front of the case (below) sits right above this
          // plaque — pin the title's top edge where a single-line title always
          // sat, and let a wrapped (2+ line) title grow downward from there,
          // instead of growing symmetrically and pushing the top edge up into
          // the glass, which dims/occludes it.
          const titleTopY = 0.8808 // = original single-line titleY (0.82) + half its line height (0.09 * 1.35 / 2)
          const titleY = titleTopY - titleHeight / 2
          const subtitleY = titleY - titleHeight / 2 - plaqueLineGap - subtitleHeight / 2
          const boxTop = titleTopY + plaquePadding
          const boxBottom = subtitleY - subtitleHeight / 2 - plaquePadding
          const plaqueHeight = boxTop - boxBottom
          const plaqueCenterY = (boxTop + boxBottom) / 2
          return (
            <>
              <mesh position={[0, plaqueCenterY, 0.08]}>
                <boxGeometry args={[1.4, plaqueHeight, 0.03]} />
                <meshStandardMaterial color="#241d14" />
              </mesh>
              <Text
                position={[0, titleY, 0.11]}
                fontSize={titleSpec.fontSize}
                color="#f3ebdd"
                anchorX="center"
                anchorY="middle"
                maxWidth={titleSpec.maxWidth}
                textAlign="center"
                material-toneMapped={false}
                sdfGlyphSize={SDF_GLYPH_SIZE}
                frustumCulled={false}
              >
                {titleSpec.text}
              </Text>
              <Text
                position={[0, subtitleY, 0.11]}
                fontSize={subtitleSpec.fontSize}
                color="#c9b896"
                anchorX="center"
                anchorY="middle"
                maxWidth={subtitleSpec.maxWidth}
                textAlign="center"
                material-toneMapped={false}
                sdfGlyphSize={SDF_GLYPH_SIZE}
              >
                {subtitleSpec.text}
              </Text>
            </>
          )
        })()}
    </group>
  )
}

function DoorwayBanner({ x, z, yaw, lines }: { x: number; z: number; yaw: number; lines: string[] }) {
  const specs: TextLineSpec[] = [
    { text: lines[0], fontSize: 0.16, maxWidth: 3 },
    { text: lines[1], fontSize: 0.14, maxWidth: 3 },
    { text: lines[2], fontSize: 0.11, maxWidth: 3 },
  ]
  return <AutoSizedPanel x={x} z={z} yaw={yaw} y={4.4} lines={specs} />
}

function ExitBanner({ x, z, yaw, lines }: { x: number; z: number; yaw: number; lines: string[] }) {
  const specs: TextLineSpec[] = [{ text: lines[0], fontSize: 0.14, maxWidth: 2.6 }]
  return <AutoSizedPanel x={x} z={z} yaw={yaw} y={2.6} lines={specs} depth={0.05} />
}

const CHEVRON_GEOMETRY = (() => {
  const shape = new THREE.Shape()
  shape.moveTo(-0.3, 0.28)
  shape.lineTo(0.35, 0)
  shape.lineTo(-0.3, -0.28)
  shape.lineTo(-0.1, -0.15)
  shape.lineTo(0.1, 0)
  shape.lineTo(-0.1, 0.15)
  shape.closePath()
  return new THREE.ShapeGeometry(shape)
})()

/** A chevron lying flat on the floor, one of a path of them leading to the next
 * doorway. Pulses gently in sequence (phase offset by index along the path),
 * and brightens for a few seconds right after an exhibit panel closes. */
function FloorArrow({ x, z, yaw, index }: { x: number; z: number; yaw: number; index: number }) {
  const materialRef = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(({ clock }) => {
    const mat = materialRef.current
    if (!mat) return
    const pulse = 0.55 + 0.45 * Math.sin(clock.elapsedTime * 1.6 - index * 0.5)
    const arrowPulseAt = useGameStore.getState().arrowPulseAt
    const sinceClose = arrowPulseAt ? Date.now() - arrowPulseAt : Infinity
    const highlight = sinceClose < ARROW_PULSE_WINDOW ? 1 - sinceClose / ARROW_PULSE_WINDOW : 0
    mat.emissiveIntensity = pulse * (0.9 + highlight * 1.8)
  })

  return (
    <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, yaw]} geometry={CHEVRON_GEOMETRY}>
      <meshStandardMaterial ref={materialRef} color="#c9a227" emissive="#c9a227" roughness={0.4} />
    </mesh>
  )
}

export function Scene() {
  return (
    <>
      <hemisphereLight args={['#8a7555', '#241c14', 1.4]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 4]} intensity={0.5} color="#f4d27a" castShadow={false} />
      <Floor />
      <Walls />
      {museumLayout.exhibits.map((ex) => (
        <WallDisplay key={ex.entryId} entryId={ex.entryId} x={ex.x} z={ex.z} yaw={ex.yaw} />
      ))}
      {museumLayout.doorwayBanners.map((b, i) => (
        <DoorwayBanner key={i} {...b} />
      ))}
      {museumLayout.exitBanners.map((b, i) => (
        <ExitBanner key={i} {...b} />
      ))}
      {museumLayout.floorArrows.map((a, i) => (
        <FloorArrow key={i} {...a} index={i} />
      ))}
      {museumLayout.corridorContents.map((corridor) => (
        <Corridor key={corridor.forKey} corridor={corridor} />
      ))}
    </>
  )
}
