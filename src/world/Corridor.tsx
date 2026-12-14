import { useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import type { CorridorContent } from './layout'
import { useGameStore } from '../store/useGameStore'
import { AutoSizedPanel, SDF_GLYPH_SIZE } from './AutoSizedPanel'
import { BANNER_BOARD_SIZE, type TextLineSpec } from './textMetrics'

function yearLabel(year: number): string {
  return `${Math.abs(Math.round(year))} ${year < 0 ? 'BCE' : 'CE'}`
}

/** How far along routeStart→routeEnd the live player position projects to, clamped to [0,1]. */
function useRouteProgress(start: { x: number; z: number }, end: { x: number; z: number }) {
  const progress = useRef(0)
  useFrame(() => {
    const p = useGameStore.getState().playerPosition
    const dx = end.x - start.x
    const dz = end.z - start.z
    const lenSq = dx * dx + dz * dz || 1
    const t = ((p.x - start.x) * dx + (p.z - start.z) * dz) / lenSq
    progress.current = Math.max(0, Math.min(1, t))
  })
  return progress
}

/** A plaque on the corridor wall that ticks from the previous stop's year to the
 * next one's as the visitor walks (or glides) through. */
function YearCounter({ start, end, progress }: { start: number; end: number; progress: React.RefObject<number> }) {
  const [label, setLabel] = useState(() => yearLabel(start))
  const lastYear = useRef(start)

  useFrame(() => {
    const year = Math.round(start + (end - start) * progress.current)
    if (year !== lastYear.current) {
      lastYear.current = year
      setLabel(yearLabel(year))
    }
  })

  return (
    <group position={[1, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[1, 0.4, 0.04]} />
        <meshStandardMaterial color="#1c1712" />
      </mesh>
      <Text
        position={[0, 0, 0.03]}
        fontSize={0.16}
        color="#c9a227"
        anchorX="center"
        anchorY="middle"
        material-toneMapped={false}
        sdfGlyphSize={SDF_GLYPH_SIZE}
      >
        {label}
      </Text>
    </group>
  )
}

function RouteMap({ corridor }: { corridor: CorridorContent }) {
  const { routeStart, routeEnd, waypointDots, fromYear, toYear } = corridor
  const midX = (routeStart.x + routeEnd.x) / 2
  const midZ = (routeStart.z + routeEnd.z) / 2
  const dx = routeEnd.x - routeStart.x
  const dz = routeEnd.z - routeStart.z
  const length = Math.hypot(dx, dz)
  // Same convention as every other oriented element in the scene (see
  // yawFromDir in layout.ts): local +Z faces back toward the start, so a
  // visitor walking from start to end sees text front-on, not its backside.
  const yaw = Math.atan2(-dx, -dz)

  const progress = useRouteProgress(routeStart, routeEnd)
  const lineRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    const t = progress.current
    if (lineRef.current) {
      lineRef.current.scale.z = Math.max(0.001, t)
      // Local +Z = start, local -Z = end — the glowing segment grows from the
      // start end down toward however far the visitor has actually progressed.
      lineRef.current.position.z = length / 2 - (length * t) / 2
    }
  })

  return (
    <group position={[midX, 0, midZ]} rotation={[0, yaw, 0]}>
      {/* Route strip, a shade lighter than the main floor */}
      <mesh position={[0, -0.03, 0]} receiveShadow>
        <boxGeometry args={[1.6, 0.02, length * 0.96]} />
        <meshStandardMaterial color="#4a3b22" roughness={0.85} />
      </mesh>
      {/* Animated glowing line, grows with the visitor's progress through the corridor */}
      <mesh ref={lineRef} position={[0, -0.015, 0]}>
        <boxGeometry args={[0.18, 0.02, length]} />
        <meshStandardMaterial color="#f4d27a" emissive="#f4d27a" emissiveIntensity={1.4} />
      </mesh>
      {waypointDots.map((dot, i) => {
        const localZ = length / 2 - Math.hypot(dot.x - routeStart.x, dot.z - routeStart.z)
        return (
          <group key={i} position={[0, 0, localZ]}>
            <mesh position={[0, 0.03, 0]}>
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.8} />
            </mesh>
            {/* troika/drei <Text> defaults to a double-sided plane — seen from
                behind (e.g. walking the corridor in reverse, or just turning
                around to look back), the same texture reads mirrored. Render
                a front copy and a back copy, each single-sided, so the name
                reads correctly from either direction instead of backwards
                from one of them. */}
            <Text
              position={[0.5, 0.3, 0]}
              fontSize={0.1}
              color="#e9e2d0"
              anchorX="left"
              anchorY="middle"
              material-toneMapped={false}
              material-side={THREE.FrontSide}
              sdfGlyphSize={SDF_GLYPH_SIZE}
            >
              {dot.name}
            </Text>
            <Text
              position={[0.5, 0.3, 0]}
              rotation={[0, Math.PI, 0]}
              fontSize={0.1}
              color="#e9e2d0"
              anchorX="left"
              anchorY="middle"
              material-toneMapped={false}
              material-side={THREE.FrontSide}
              sdfGlyphSize={SDF_GLYPH_SIZE}
            >
              {dot.name}
            </Text>
          </group>
        )
      })}
      {fromYear !== null && toYear !== null && <YearCounter start={fromYear} end={toYear} progress={progress} />}
    </group>
  )
}

function ConnectionPanel({
  x,
  z,
  yaw,
  text,
  panelKey,
}: {
  x: number
  z: number
  yaw: number
  text: string
  panelKey: string
}) {
  const highlighted = useGameStore((s) => s.highlightedPanelKey === panelKey)
  if (!text) return null
  const specs: TextLineSpec[] = [{ text, fontSize: 0.1, maxWidth: 2.2 }]
  return <AutoSizedPanel x={x} z={z} yaw={yaw} y={1.7} lines={specs} depth={0.05} highlighted={highlighted} />
}

export function Corridor({ corridor }: { corridor: CorridorContent }) {
  const archSpecs: TextLineSpec[] = corridor.archText
    ? [{ text: corridor.archText, fontSize: 0.15, maxWidth: BANNER_BOARD_SIZE.width }]
    : []

  return (
    <>
      {archSpecs.length > 0 && (
        <AutoSizedPanel
          x={corridor.archPosition.x}
          z={corridor.archPosition.z}
          yaw={corridor.archPosition.yaw}
          y={3.6}
          lines={archSpecs}
          fixedSize={BANNER_BOARD_SIZE}
        />
      )}
      {corridor.waypointDots.length > 0 && <RouteMap corridor={corridor} />}
      {corridor.panels.map((panel) => (
        <ConnectionPanel key={panel.key} x={panel.x} z={panel.z} yaw={panel.yaw} text={panel.text} panelKey={panel.key} />
      ))}
    </>
  )
}
