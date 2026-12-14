import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboard } from './useKeyboard'
import { resolveCollisions } from './collision'
import { museumLayout } from '../world/museum'
import { useGameStore } from '../store/useGameStore'
import type { CorridorPanel } from '../world/layout'
import { END_OF_EXHIBITION_TEXT } from '../world/exitRoomContent'

const PANEL_TITLES: Record<CorridorPanel['key'], string> = {
  whereHeaded: "Where we're headed",
  whatConnects: 'What connects them',
  whyGlobal: "Why it's global",
}

const CORRIDOR_PANEL_INTERACT_RADIUS = 2.2

const readableCorridorPanels = [
  ...museumLayout.corridorContents.flatMap((c) =>
    c.panels
      .filter((p) => p.text)
      .map((p) => ({ x: p.x, z: p.z, title: PANEL_TITLES[p.key], text: p.text, isEndOfExhibition: false })),
  ),
  ...museumLayout.exitRoomPanels
    .filter((p) => p.key === 'endOfExhibition')
    .map((p) => ({
      x: p.x,
      z: p.z,
      title: 'End of the exhibition',
      text: END_OF_EXHIBITION_TEXT,
      isEndOfExhibition: true,
    })),
]

const EYE_HEIGHT = 1.6
const WALK_SPEED = 2.8
const SPRINT_SPEED = 5
const MOUSE_SENSITIVITY = 0.0022
const PLAYER_RADIUS = 0.35
const HEAD_BOB_SPEED = 9
const HEAD_BOB_AMOUNT = 0.045
const TURN_RATE = (90 * Math.PI) / 180 // rad/s, target angular velocity for arrow-key turning
const TURN_EASE = 8 // higher = snappier ease in/out
const SKIP_SPEED = 3 // m/s — the corridor glide walks at roughly this pace, not a fixed duration
const PANEL_PAUSE_MS = 2500

const prefersReducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function shortestAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2)
  if (diff > Math.PI) diff -= Math.PI * 2
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

interface GlideWaypoint {
  x: number
  z: number
  yaw: number
  pauseMs?: number
  highlightPanelKey?: string | null
}

/** Builds the full stop-by-stop path for a skip between adjacent viewpoints —
 * arch, then the three connection panels (pausing at each), then the next
 * viewing spot — so even skipping sees the connection, which is the point. */
function buildSkipWaypoints(fromIndex: number, toIndex: number): GlideWaypoint[] {
  const { viewpoints, corridorContents } = museumLayout
  const target = viewpoints[toIndex]
  const corridorIndex = Math.min(fromIndex, toIndex)
  const corridor = corridorContents[corridorIndex]
  const forward = toIndex > fromIndex

  if (!corridor) return [{ x: target.x, z: target.z, yaw: target.yaw }]

  const panelWaypoints: GlideWaypoint[] = corridor.panels.map((p: CorridorPanel) => ({
    x: p.x,
    z: p.z,
    yaw: p.yaw,
    pauseMs: prefersReducedMotion ? 300 : PANEL_PAUSE_MS,
    highlightPanelKey: p.key,
  }))
  const archWaypoint: GlideWaypoint = {
    x: corridor.archPosition.x,
    z: corridor.archPosition.z,
    yaw: corridor.archPosition.yaw,
  }
  const ordered = forward ? [archWaypoint, ...panelWaypoints] : [...panelWaypoints].reverse().concat(archWaypoint)
  const finalLeg: GlideWaypoint = { x: target.x, z: target.z, yaw: target.yaw }
  return [...ordered.map(flipYawIfBackward(forward)), finalLeg]
}

// When walking a corridor backward, face the direction of travel (back toward
// the previous stop) rather than reusing the forward-facing yaw at each waypoint.
function flipYawIfBackward(forward: boolean) {
  return (wp: GlideWaypoint): GlideWaypoint =>
    forward || wp.highlightPanelKey ? wp : { ...wp, yaw: wp.yaw + Math.PI }
}

export function PlayerController() {
  const { camera, gl } = useThree()
  const keys = useKeyboard()
  const { playerSpawn, viewpoints } = museumLayout
  const position = useRef({ x: playerSpawn.x, z: playerSpawn.z })
  const yaw = useRef(playerSpawn.yaw)
  const pitch = useRef(0)
  const bobPhase = useRef(0)
  const turnVelocity = useRef(0)
  const tourIndex = useRef(0) // index into viewpoints; 0 = entrance

  const glideQueue = useRef<GlideWaypoint[]>([])
  const pendingPauseMs = useRef(0)
  const glideSeg = useRef<{
    active: boolean
    paused: boolean
    pauseRemainingMs: number
    elapsed: number
    duration: number
    fromX: number
    fromZ: number
    fromYaw: number
    toX: number
    toZ: number
    toYaw: number
    highlightPanelKey: string | null
  }>({
    active: false,
    paused: false,
    pauseRemainingMs: 0,
    elapsed: 0,
    duration: 1,
    fromX: 0,
    fromZ: 0,
    fromYaw: 0,
    toX: 0,
    toZ: 0,
    toYaw: 0,
    highlightPanelKey: null,
  })

  const activeExhibitId = useGameStore((s) => s.activeExhibitId)
  const openExhibit = useGameStore((s) => s.openExhibit)
  const closeExhibit = useGameStore((s) => s.closeExhibit)
  const setPointerLocked = useGameStore((s) => s.setPointerLocked)
  const setNearbyExhibitId = useGameStore((s) => s.setNearbyExhibitId)
  const setSprinting = useGameStore((s) => s.setSprinting)
  const toggleMinimap = useGameStore((s) => s.toggleMinimap)
  const toggleHelp = useGameStore((s) => s.toggleHelp)
  const setPlayerPosition = useGameStore((s) => s.setPlayerPosition)
  const setHighlightedPanelKey = useGameStore((s) => s.setHighlightedPanelKey)
  // Zustand notifies subscribers on every set() call regardless of whether the
  // value actually changed. Calling this unconditionally from high-frequency
  // events (mousemove, held-key repeat) re-renders every ConnectionPanel on
  // every event — enough to choke the render loop and starve useFrame deltas.
  // Only notify when the value genuinely changes.
  const clearHighlight = () => {
    if (useGameStore.getState().highlightedPanelKey !== null) setHighlightedPanelKey(null)
  }
  const activeCorridorPanel = useGameStore((s) => s.activeCorridorPanel)
  const openCorridorPanel = useGameStore((s) => s.openCorridorPanel)
  const closeCorridorPanel = useGameStore((s) => s.closeCorridorPanel)
  const setNearbyCorridorPanel = useGameStore((s) => s.setNearbyCorridorPanel)

  const activeExhibitIdRef = useRef(activeExhibitId)
  useEffect(() => {
    activeExhibitIdRef.current = activeExhibitId
  }, [activeExhibitId])
  const activeCorridorPanelRef = useRef(activeCorridorPanel)
  useEffect(() => {
    activeCorridorPanelRef.current = activeCorridorPanel
  }, [activeCorridorPanel])
  const anyPanelOpen = () => !!activeExhibitIdRef.current || !!activeCorridorPanelRef.current

  const beginSegmentTo = (wp: GlideWaypoint) => {
    const g = glideSeg.current
    const dist = Math.hypot(wp.x - position.current.x, wp.z - position.current.z)
    g.active = true
    g.paused = false
    g.pauseRemainingMs = 0
    g.elapsed = 0
    g.duration = prefersReducedMotion ? 0.08 : Math.max(0.3, dist / SKIP_SPEED)
    g.fromX = position.current.x
    g.fromZ = position.current.z
    g.fromYaw = yaw.current
    g.toX = wp.x
    g.toZ = wp.z
    g.toYaw = yaw.current + shortestAngleDelta(yaw.current, wp.yaw)
    g.highlightPanelKey = wp.highlightPanelKey ?? null
    pendingPauseMs.current = wp.pauseMs ?? 0
    clearHighlight()
  }

  const advanceGlide = () => {
    const next = glideQueue.current.shift()
    if (!next) {
      glideSeg.current.active = false
      clearHighlight()
      return
    }
    beginSegmentTo(next)
  }

  const startSkip = (direction: 1 | -1) => {
    const fromIndex = tourIndex.current
    const toIndex = Math.max(0, Math.min(viewpoints.length - 1, fromIndex + direction))
    if (toIndex === fromIndex) return
    tourIndex.current = toIndex
    glideQueue.current = buildSkipWaypoints(fromIndex, toIndex)
    advanceGlide()
  }

  // Pointer lock lifecycle
  useEffect(() => {
    const canvas = gl.domElement

    const onEnter = () => {
      if (!anyPanelOpen()) canvas.requestPointerLock()
    }
    const onLockChange = () => {
      setPointerLocked(document.pointerLockElement === canvas)
    }
    const onMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return
      glideSeg.current.active = false
      clearHighlight()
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, setPointerLocked])

  // Exhibit interaction, skip-glide, minimap/help toggles, escape handling
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.code === 'KeyE' || e.code === 'Enter') && !anyPanelOpen()) {
        const store = useGameStore.getState()
        if (store.nearbyExhibitId) openExhibit(store.nearbyExhibitId)
        else if (store.nearbyCorridorPanel) openCorridorPanel(store.nearbyCorridorPanel)
      }
      if (e.code === 'Escape') {
        if (activeExhibitIdRef.current) closeExhibit()
        else if (activeCorridorPanelRef.current) closeCorridorPanel()
        else if (document.pointerLockElement) document.exitPointerLock()
      }
      if (!anyPanelOpen()) {
        const isNext = e.code === 'Period' || e.code === 'KeyN' || e.code === 'BracketRight'
        const isPrev = e.code === 'Comma' || e.code === 'KeyB' || e.code === 'BracketLeft'
        if (isNext || isPrev) {
          const g = glideSeg.current
          // "Pressing > again during a pause continues immediately" — don't restart,
          // just cut the current pause short and let the queue carry on.
          if (g.active && g.paused) {
            g.paused = false
            g.pauseRemainingMs = 0
          } else {
            startSkip(isNext ? 1 : -1)
          }
        }
        if (e.code === 'KeyM') toggleMinimap()
        if (e.code === 'KeyH' || e.code === 'Slash') toggleHelp()
      }
      // Any real movement key cancels the glide and gives control straight back.
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        glideSeg.current.active = false
        clearHighlight()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openExhibit, closeExhibit, openCorridorPanel, closeCorridorPanel, toggleMinimap, toggleHelp])

  // Release pointer lock whenever a panel opens
  useEffect(() => {
    if ((activeExhibitId || activeCorridorPanel) && document.pointerLockElement) {
      document.exitPointerLock()
    }
  }, [activeExhibitId, activeCorridorPanel])

  useFrame((_, delta) => {
    const k = keys.current
    const panelOpen = anyPanelOpen()

    if (!panelOpen && glideSeg.current.active) {
      const g = glideSeg.current
      if (g.paused) {
        g.pauseRemainingMs -= delta * 1000
        setHighlightedPanelKey(g.highlightPanelKey)
        if (g.pauseRemainingMs <= 0) {
          g.paused = false
          advanceGlide()
        }
      } else {
        g.elapsed += delta
        const t = Math.min(1, g.elapsed / g.duration)
        position.current = { x: g.fromX + (g.toX - g.fromX) * t, z: g.fromZ + (g.toZ - g.fromZ) * t }
        yaw.current = g.fromYaw + (g.toYaw - g.fromYaw) * t
        if (t >= 1) {
          if (pendingPauseMs.current > 0) {
            g.paused = true
            g.pauseRemainingMs = pendingPauseMs.current
            pendingPauseMs.current = 0
          } else {
            advanceGlide()
          }
        }
      }
    } else if (!panelOpen) {
      const targetTurnVel = (k.ArrowLeft ? TURN_RATE : 0) - (k.ArrowRight ? TURN_RATE : 0)
      turnVelocity.current += (targetTurnVel - turnVelocity.current) * Math.min(1, delta * TURN_EASE)
      if (Math.abs(turnVelocity.current) > 0.0005) {
        yaw.current += turnVelocity.current * delta
      }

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

      let nearestPanel: { title: string; text: string; isEndOfExhibition?: boolean } | null = null
      let nearestPanelDist = Infinity
      for (const panel of readableCorridorPanels) {
        const d = Math.hypot(position.current.x - panel.x, position.current.z - panel.z)
        if (d <= CORRIDOR_PANEL_INTERACT_RADIUS && d < nearestPanelDist) {
          nearestPanel = { title: panel.title, text: panel.text, isEndOfExhibition: panel.isEndOfExhibition }
          nearestPanelDist = d
        }
      }
      setNearbyCorridorPanel(nearestPanel)

      setPlayerPosition({ x: position.current.x, z: position.current.z, yaw: yaw.current })
    }

    const bob = !panelOpen && !prefersReducedMotion ? Math.sin(bobPhase.current) * HEAD_BOB_AMOUNT : 0
    camera.position.set(position.current.x, EYE_HEIGHT + bob, position.current.z)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(pitch.current, yaw.current, 0)
  })

  return null
}
