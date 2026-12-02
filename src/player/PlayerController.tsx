import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboard } from './useKeyboard'
import { resolveCollisions } from './collision'
import { walls, exhibits, playerSpawn } from '../world/layout'
import { useGameStore } from '../store/useGameStore'

const EYE_HEIGHT = 1.6
const WALK_SPEED = 2.8
const SPRINT_SPEED = 5
const TURN_SPEED = 2.2 // rad/s, keyboard turn (no mouse needed)
const MOUSE_SENSITIVITY = 0.0022
const PLAYER_RADIUS = 0.35
const HEAD_BOB_SPEED = 9
const HEAD_BOB_AMOUNT = 0.045

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function PlayerController() {
  const { camera, gl } = useThree()
  const keys = useKeyboard()
  const position = useRef({ x: playerSpawn.x, z: playerSpawn.z })
  const yaw = useRef(playerSpawn.yaw)
  const pitch = useRef(0)
  const bobPhase = useRef(0)

  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const closeExhibit = useGameStore((s) => s.closeExhibit)
  const setPointerLocked = useGameStore((s) => s.setPointerLocked)
  const setNearbyExhibitId = useGameStore((s) => s.setNearbyExhibitId)
  const setSprinting = useGameStore((s) => s.setSprinting)

  const activeExhibitIdRef = useRef(activeExhibitId)
  useEffect(() => {
    activeExhibitIdRef.current = activeExhibitId
  }, [activeExhibitId])

  // Pointer lock lifecycle
  useEffect(() => {
    const canvas = gl.domElement

    const onEnter = () => {
      if (!activeExhibitIdRef.current) canvas.requestPointerLock()
    }
    const onLockChange = () => {
      setPointerLocked(document.pointerLockElement === canvas)
    }
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return
      yaw.current -= e.movementX * MOUSE_SENSITIVITY
      pitch.current -= e.movementY * MOUSE_SENSITIVITY
      pitch.current = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, pitch.current))
    }

    window.addEventListener('intransit:enter', onEnter)
    document.addEventListener('pointerlockchange', onLockChange)
    document.addEventListener('mousemove', onMouseMove)
    return () => {
      window.removeEventListener('intransit:enter', onEnter)
      document.removeEventListener('pointerlockchange', onLockChange)
      document.removeEventListener('mousemove', onMouseMove)
    }
  }, [gl, setPointerLocked])

  // Exhibit interaction + exit-panel pointer release
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.code === 'KeyE' || e.code === 'Enter') && !activeExhibitIdRef.current) {
        const store = useGameStore.getState()
        if (store.nearbyExhibitId) openExhibit(store.nearbyExhibitId)
      }
      if (e.code === 'Escape') {
        if (activeExhibitIdRef.current) closeExhibit()
        else if (document.pointerLockElement) document.exitPointerLock()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openExhibit, closeExhibit])

  // Release pointer lock whenever a panel opens
  useEffect(() => {
    if (activeExhibitId && document.pointerLockElement) {
      document.exitPointerLock()
    }
  }, [activeExhibitId])

  useFrame((_, delta) => {
    const k = keys.current
    const panelOpen = !!activeExhibitIdRef.current

    if (!panelOpen) {
      // Keyboard turn (arrow left/right) — independent of mouse look
      if (k.ArrowLeft) yaw.current += TURN_SPEED * delta
      if (k.ArrowRight) yaw.current -= TURN_SPEED * delta

      const sprinting = !!(k.ShiftLeft || k.ShiftRight)
      setSprinting(sprinting)
      const speed = sprinting ? SPRINT_SPEED : WALK_SPEED

      const forwardInput = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0)
      const strafeInput = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0)

      if (forwardInput !== 0 || strafeInput !== 0) {
        const len = Math.hypot(forwardInput, strafeInput) || 1
        const fx = -Math.sin(yaw.current)
        const fz = -Math.cos(yaw.current)
        const rx = Math.cos(yaw.current)
        const rz = -Math.sin(yaw.current)

        const moveX = ((fx * forwardInput + rx * strafeInput) / len) * speed * delta
        const moveZ = ((fz * forwardInput + rz * strafeInput) / len) * speed * delta

        const resolved = resolveCollisions(
          position.current.x + moveX,
          position.current.z + moveZ,
          PLAYER_RADIUS,
          walls,
        )
        position.current = resolved

        if (!prefersReducedMotion) {
          bobPhase.current += delta * HEAD_BOB_SPEED
        }
      }

      // Nearby exhibit check
      let nearest: string | null = null
      let nearestDist = Infinity
      for (const ex of exhibits) {
        const d = Math.hypot(position.current.x - ex.x, position.current.z - ex.z)
        if (d <= ex.interactRadius && d < nearestDist) {
          nearest = ex.entryId
          nearestDist = d
        }
      }
      setNearbyExhibitId(nearest)
    }

    const bob = !panelOpen && !prefersReducedMotion ? Math.sin(bobPhase.current) * HEAD_BOB_AMOUNT : 0
    camera.position.set(position.current.x, EYE_HEIGHT + bob, position.current.z)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(pitch.current, yaw.current, 0)
  })

  return null
}
