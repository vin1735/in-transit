import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { useParams } from 'react-router-dom'
import { Scene } from '../world/Scene'
import { PlayerController } from '../player/PlayerController'
import { TitleCard } from './TitleCard'
import { Hud } from './Hud'
import { ExhibitPanel } from './ExhibitPanel'
import { Minimap } from './Minimap'
import { HelpOverlay } from './HelpOverlay'
import { useGameStore } from '../store/useGameStore'

export function Experience() {
  const { id } = useParams()
  const openExhibit = useGameStore((s) => s.openExhibit)
  const setHasEntered = useGameStore((s) => s.setHasEntered)

  // Deep link support: /#/exhibit/:id opens straight to that exhibit's panel.
  useEffect(() => {
    if (id) {
      setHasEntered(true)
      openExhibit(id)
    }
  }, [id, openExhibit, setHasEntered])

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0a0908]">
      <Canvas
        shadows
        camera={{ fov: 70, near: 0.1, far: 100, position: [0, 1.6, 0] }}
        gl={{ toneMappingExposure: 1.35 }}
      >
        <Scene />
        <PlayerController />
      </Canvas>
      <TitleCard />
      <Hud />
      <Minimap />
      <HelpOverlay />
      <ExhibitPanel />
    </div>
  )
}
