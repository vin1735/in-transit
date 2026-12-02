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

function HeroVitrine({ entryId, x, z }: { entryId: string; x: number; z: number }) {
  const entry = getEntryById(entryId)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const nearby = useGameStore((s) => s.nearbyExhibitId === entryId)
  const isSolokha = entryId === SOLOKHA_ENTRY_ID

  return (
    <group position={[x, 0, z]}>
      {/* Plinth */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow onClick={() => openExhibit(entryId)}>
        <boxGeometry args={[1.2, 1, 1.2]} />
        <meshStandardMaterial color={isSolokha ? '#120d08' : '#1c1712'} roughness={0.7} />
      </mesh>
      {/* Vitrine glass (Solokha skips the case — a bare raking-lit offering, per the room's benchmark design) */}
      {!isSolokha && (
        <mesh position={[0, 1.4, 0]} onClick={() => openExhibit(entryId)}>
          <boxGeometry args={[0.9, 0.8, 0.9]} />
          <meshPhysicalMaterial
            color="#c9a227"
            transparent
            opacity={0.18}
            roughness={0.05}
            transmission={0.9}
            thickness={0.2}
          />
        </mesh>
      )}
      {/* Shadow-casting kept to the Room 2 benchmark only — performance budget caps shadow lights at 2 at a time; the rest get the art pass in Phase 3. */}
      <pointLight
        position={isSolokha ? [0.6, 2.2, 0.6] : [0, 2.6, 0]}
        intensity={isSolokha ? 14 : 8}
        distance={isSolokha ? 5 : 6}
        color="#f4d27a"
        castShadow={isSolokha}
      />
      {entry && (
        <Text
          position={[0, isSolokha ? 1.5 : 2.3, 0]}
          fontSize={0.18}
          color="#e9e2d0"
          anchorX="center"
          anchorY="middle"
          maxWidth={2.5}
          frustumCulled={false}
        >
          {entry.title}
        </Text>
      )}
      {nearby && (
        <Text
          position={[0, isSolokha ? 1.1 : 1.9, 0]}
          fontSize={0.14}
          color="#c9a227"
          anchorX="center"
          anchorY="middle"
        >
          [E] Read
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
        <boxGeometry args={[2.6, 0.5, 0.05]} />
        <meshStandardMaterial color="#1c1712" />
      </mesh>
      <Text position={[0, 0, 0.035]} fontSize={0.13} color="#c9a227" anchorX="center" anchorY="middle" maxWidth={2.4}>
        {lines[0]}
      </Text>
    </group>
  )
}

export function Scene() {
  return (
    <>
      <hemisphereLight args={['#4a4030', '#0a0908', 0.5]} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 8, 4]} intensity={0.3} color="#f4d27a" castShadow={false} />
      <Floor />
      <Walls />
      {museumLayout.exhibits.map((ex) => (
        <HeroVitrine key={ex.entryId} entryId={ex.entryId} x={ex.x} z={ex.z} />
      ))}
      {museumLayout.doorwayBanners.map((b, i) => (
        <DoorwayBanner key={i} {...b} />
      ))}
      {museumLayout.exitBanners.map((b, i) => (
        <ExitBanner key={i} {...b} />
      ))}
    </>
  )
}
