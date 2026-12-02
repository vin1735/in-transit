import { Text } from '@react-three/drei'
import { museumLayout } from './museum'
import { useGameStore } from '../store/useGameStore'
import { getEntryById } from '../content/loader'

const SOLOKHA_ENTRY_ID = 'scythian-comb'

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
          <meshStandardMaterial color="#2b241c" roughness={0.9} />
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
          <meshStandardMaterial color="#3a3228" roughness={0.95} />
        </mesh>
      ))}
    </>
  )
}

/** A wall-mounted display case — a recessed frame with the artifact behind glass,
 * spotlit, like a painting or relic in an actual museum. Replaces the old
 * freestanding pedestal-in-the-middle-of-the-room treatment. */
function WallDisplay({ entryId, x, z, yaw }: { entryId: string; x: number; z: number; yaw: number }) {
  const entry = getEntryById(entryId)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const isSolokha = entryId === SOLOKHA_ENTRY_ID

  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]}>
      {/* Backing frame, flush against the wall behind it */}
      <mesh position={[0, 2, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 2.6, 0.12]} />
        <meshStandardMaterial color="#120d08" roughness={0.8} />
      </mesh>
      {/* The artifact "plaque" — a placeholder for the real photo, lit from the front */}
      <mesh position={[0, 2, 0.02]} onClick={() => openExhibit(entryId)}>
        <boxGeometry args={[1.7, 2.1, 0.04]} />
        <meshStandardMaterial color={isSolokha ? '#2a2114' : '#241c14'} roughness={0.5} />
      </mesh>
      {/* Glass pane in front of the case */}
      <mesh position={[0, 2, 0.1]} onClick={() => openExhibit(entryId)}>
        <boxGeometry args={[1.9, 2.3, 0.02]} />
        <meshPhysicalMaterial
          color="#c9a227"
          transparent
          opacity={0.12}
          roughness={0.03}
          transmission={0.95}
          thickness={0.05}
        />
      </mesh>
      {/* Gallery spotlight, angled down onto the case from the front */}
      <spotLight
        position={[0, 4.6, 1.4]}
        target-position={[0, 2, 0.1]}
        angle={0.5}
        penumbra={0.6}
        intensity={isSolokha ? 34 : 22}
        distance={7}
        color="#f4d27a"
        castShadow={isSolokha}
      />
      {/* Museum-label plaque below the case */}
      <mesh position={[0, 0.75, 0.08]}>
        <boxGeometry args={[1.4, 0.4, 0.03]} />
        <meshStandardMaterial color="#1c1712" />
      </mesh>
      {entry && (
        <Text
          position={[0, 0.82, 0.11]}
          fontSize={0.09}
          color="#e9e2d0"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.3}
          textAlign="center"
          frustumCulled={false}
        >
          {entry.title}
        </Text>
      )}
      {entry && (
        <Text
          position={[0, 0.65, 0.11]}
          fontSize={0.065}
          color="#a89a7e"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.3}
          textAlign="center"
        >
          {`${entry.dateLabel} · ${entry.sourceType.toUpperCase()}`}
        </Text>
      )}
    </group>
  )
}

function DoorwayBanner({ x, z, yaw, lines }: { x: number; z: number; yaw: number; lines: string[] }) {
  return (
    <group position={[x, 4.4, z]} rotation={[0, yaw, 0]}>
      <mesh>
        <boxGeometry args={[3.2, 0.9, 0.06]} />
        <meshStandardMaterial color="#1c1712" />
      </mesh>
      <Text position={[0, 0.22, 0.04]} fontSize={0.16} color="#c9a227" anchorX="center" anchorY="middle" maxWidth={3}>
        {lines[0]}
      </Text>
      <Text position={[0, -0.05, 0.04]} fontSize={0.14} color="#e9e2d0" anchorX="center" anchorY="middle" maxWidth={3}>
        {lines[1]}
      </Text>
      <Text position={[0, -0.3, 0.04]} fontSize={0.11} color="#a89a7e" anchorX="center" anchorY="middle" maxWidth={3}>
        {lines[2]}
      </Text>
    </group>
  )
}

function ExitBanner({ x, z, yaw, lines }: { x: number; z: number; yaw: number; lines: string[] }) {
  return (
    <group position={[x, 2.6, z]} rotation={[0, yaw, 0]}>
      <mesh>
        <boxGeometry args={[2.8, 0.55, 0.05]} />
        <meshStandardMaterial color="#1c1712" />
      </mesh>
      <Text position={[0, 0, 0.035]} fontSize={0.14} color="#c9a227" anchorX="center" anchorY="middle" maxWidth={2.6}>
        {lines[0]}
      </Text>
    </group>
  )
}

/** A glowing arrow on the floor pointing toward the next doorway — wayfinding you
 * don't have to look up for. */
function FloorArrow({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  return (
    <group position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, yaw]}>
      <mesh>
        <coneGeometry args={[0.45, 1.1, 3]} />
        <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.9} roughness={0.4} />
      </mesh>
    </group>
  )
}

export function Scene() {
  return (
    <>
      <hemisphereLight args={['#6b5c45', '#1a1510', 2]} />
      <ambientLight intensity={1} />
      <directionalLight position={[4, 8, 4]} intensity={0.9} color="#f4d27a" castShadow={false} />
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
        <FloorArrow key={i} {...a} />
      ))}
    </>
  )
}
