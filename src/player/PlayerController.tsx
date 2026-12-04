import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboard } from './useKeyboard'
import { resolveCollisions } from './collision'
import { museumLayout } from '../world/museum'
import { useGameStore } from '../store/useGameStore'

const EYE_HEIGHT = 1.6
const WALK_SPEED = 2.8
const SPRINT_SPEED = 5
const MOUSE_SENSITIVITY = 0.0022
const PLAYER_RADIUS = 0.35
const HEAD_BOB_SPEED = 9
const HEAD_BOB_AMOUNT = 0.045
const GUIDE_SPEED = 7 // m/s-ish — duration derives from distance, clamped below
const MIN_GUIDE_DURATION = 5 // seconds — enough to read the doorway banner mid-glide
const MAX_GUIDE_DURATION = 8

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2)
  if (diff > Math.PI) diff -= Math.PI * 2
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

export function PlayerController() {
  const { camera, gl } = useThree()
  const keys = useKeyboard()
  const { playerSpawn, viewpoints } = museumLayout
  const position = useRef({ x: playerSpawn.x, z: playerSpawn.z })
  const yaw = useRef(playerSpawn.yaw)
  const pitch = useRef(0)
  const bobPhase = useRef(0)
  const tourIndex = useRef(0) // index into viewpoints; 0 = entrance

  const guide = useRef<{
    active: boolean
    elapsed: number
    duration: number
    fromX: number
    fromZ: number
    fromYaw: number
    toX: number
    toZ: number
    toYaw: number
  }>({ active: false, elapsed: 0, duration: 1, fromX: 0, fromZ: 0, fromYaw: 0, toX: 0, toZ: 0, toYaw: 0 })

  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const closeExhibit = useGameStore((s) => s.closeExhibit)
  const setPointerLocked = useGameStore((s) => s.setPointerLocked)
  const setNearbyExhibitId = useGameStore((s) => s.setNearbyExhibitId)
  const setSprinting = useGameStore((s) => s.setSprinting)
  const toggleMinimap = useGameStore((s) => s.toggleMinimap)
  const toggleHelp = useGameStore((s) => s.toggleHelp)
  const setPlayerPosition = useGameStore((s) => s.setPlayerPosition)

  const activeExhibitIdRef = useRef(activeExhibitId)
  useEffect(() => {
    activeExhibitIdRef.current = activeExhibitId
  }, [activeExhibitId])

  const startGuide = (index: number) => {
    const clamped = Math.max(0, Math.min(viewpoints.length - 1, index))
    tourIndex.current = clamped
    const target = viewpoints[clamped]
    const dist = Math.hypot(target.x - position.current.x, target.z - position.current.z)
    guide.current = {
      active: true,
      elapsed: 0,
      duration: prefersReducedMotion
        ? 0.001
        : Math.max(MIN_GUIDE_DURATION, Math.min(MAX_GUIDE_DURATION, dist / GUIDE_SPEED)),
      fromX: position.current.x,
      fromZ: position.current.z,
      fromYaw: yaw.current,
      toX: target.x,
      toZ: target.z,
      toYaw: yaw.current + shortestAngleDelta(yaw.current, target.yaw),
    }
  }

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
      guide.current.active = false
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

  // Exhibit interaction, guided tour, minimap/help toggles, escape handling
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
      if (!activeExhibitIdRef.current) {
        // Right / N: advance to the next stop. Left / B: back to the previous one.
        // This is the primary way to move through the museum — walk up, read, then
        // one key takes you to the next piece, the way flipping through a gallery
        // works, rather than needing to rediscover a corridor by eye every time.
        if (e.code === 'KeyN' || e.code === 'BracketRight' || e.code === 'ArrowRight') {
          startGuide(tourIndex.current + 1)
        }
        if (e.code === 'KeyB' || e.code === 'BracketLeft' || e.code === 'ArrowLeft') {
          startGuide(tourIndex.current - 1)
        }
        if (e.code === 'KeyM') toggleMinimap()
        if (e.code === 'KeyH' || e.code === 'Slash') toggleHelp()
      }
      // W/A/S/D and up/down still walk freely and interrupt the guided tour —
      // arrow left/right no longer turn the camera (use the mouse, or A/D to strafe).
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        guide.current.active = false
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openExhibit, closeExhibit, toggleMinimap, toggleHelp])

  // Release pointer lock whenever a panel opens
  useEffect(() => {
    if (activeExhibitId && document.pointerLockElement) {
      document.exitPointerLock()
    }
  }, [activeExhibitId])

  useFrame((_, delta) => {
    const k = keys.current
    const panelOpen = !!activeExhibitIdRef.current

    if (!panelOpen && guide.current.active) {
      const g = guide.current
      g.elapsed += delta
      const t = Math.min(1, g.elapsed / g.duration)
      const eased = easeInOut(t)
      position.current = {
        x: g.fromX + (g.toX - g.fromX) * eased,
        z: g.fromZ + (g.toZ - g.fromZ) * eased,
      }
      yaw.current = g.fromYaw + (g.toYaw - g.fromYaw) * eased
      if (t >= 1) g.active = false
    } else if (!panelOpen) {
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
          museumLayout.walls,
        )
        position.current = resolved

        if (!prefersReducedMotion) {
          bobPhase.current += delta * HEAD_BOB_SPEED
        }
      }
    }

    if (!panelOpen) {
      // Nearby exhibit check
      let nearest: string | null = null
      let nearestDist = Infinity
      for (const ex of museumLayout.exhibits) {
        const d = Math.hypot(position.current.x - ex.x, position.current.z - ex.z)
        if (d <= ex.interactRadius && d < nearestDist) {
          nearest = ex.entryId
          nearestDist = d
        }
      }
      setNearbyExhibitId(nearest)
      setPlayerPosition({ x: position.current.x, z: position.current.z, yaw: yaw.current })
    }

    const bob = !panelOpen && !prefersReducedMotion ? Math.sin(bobPhase.current) * HEAD_BOB_AMOUNT : 0
    camera.position.set(position.current.x, EYE_HEIGHT + bob, position.current.z)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(pitch.current, yaw.current, 0)
  })

  return null
}
