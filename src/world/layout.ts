import type { Entry } from '../content/schema'
import { BANNER_BOARD_SIZE } from './textMetrics'
import { resolveBannerOcclusions, type OcclusionCheckable } from './occlusion'

export interface WallSegment {
  id: string
  x: number
  z: number
  hx: number
  hz: number
  height: number
}

export interface FloorSpan {
  xMin: number
  xMax: number
  zMin: number
  zMax: number
}

export interface ExhibitPlacement {
  entryId: string
  x: number
  z: number
  /** Facing direction of the case front — the way a visitor approaching from the doorway looks at it. */
  yaw: number
  interactRadius: number
}

export interface Banner {
  x: number
  z: number
  yaw: number
  lines: string[]
}

export interface FloorArrow {
  x: number
  z: number
  yaw: number
}

export interface Viewpoint {
  key: string
  x: number
  z: number
  yaw: number
}

export interface CorridorPanel {
  key: 'whereHeaded' | 'whatConnects' | 'whyGlobal'
  x: number
  z: number
  /** Facing direction when the guided glide pauses here — looking at the panel, not down the hall. */
  yaw: number
  text: string
}

export interface WaypointDot {
  name: string
  x: number
  z: number
}

export interface CorridorContent {
  /** The entry this corridor leads into ('exit' for the final corridor into the exit hall). */
  forKey: string
  archPosition: { x: number; z: number; yaw: number }
  archText: string
  routeStart: Vec2
  routeEnd: Vec2
  waypointDots: WaypointDot[]
  panels: CorridorPanel[]
  fromYear: number | null
  toYear: number | null
}

export interface SupportingPanelPlacement {
  entryId: string
  x: number
  z: number
  yaw: number
}

export interface ExitRoomPanel {
  key: 'synthesis' | 'bibliography' | 'credits' | 'endOfExhibition'
  x: number
  z: number
  yaw: number
}

export interface MuseumLayout {
  walls: WallSegment[]
  floorSpans: FloorSpan[]
  exhibits: ExhibitPlacement[]
  supportingPanels: SupportingPanelPlacement[]
  doorwayBanners: Banner[]
  exitBanners: Banner[]
  floorArrows: FloorArrow[]
  viewpoints: Viewpoint[]
  corridorContents: CorridorContent[]
  exitRoomPanels: ExitRoomPanel[]
  bounds: FloorSpan
  playerSpawn: { x: number; z: number; yaw: number }
}

const WALL_HEIGHT = 5.5
const WALL_THICK = 0.3
const CORRIDOR_WIDTH = 4
const ROOM_SIZE = 14
const LAST_ROOM_SIZE = 20
const MIN_CORRIDOR_LENGTH = 18
const MAX_CORRIDOR_LENGTH = 32
const EXIT_HALL_SIZE = 10
const VIEWPOINT_DISTANCE_FROM_VITRINE = 3.2 // under each exhibit's interactRadius (3.5); far enough back that the close-up plaque text doesn't crowd the HUD prompt
const WALL_DISPLAY_INSET = 1.3 // how far the wall-mounted case sits in front of the far wall
const FLOOR_ARROW_SPACING = 2.2 // metres between chevrons along a path
// Distance from a corridor's start to its arch panel. The previous room's exit
// banner ("Next: ...") sits right at the corridor's start facing the same
// direction, so the arch needs real clearance to not overlap it visually.
export const ARCH_DISTANCE_FROM_CURSOR = 4
// Distance the "Next: ..." exit banner floats into the next corridor from the
// gap, rather than mounting flush on the gap's own wall — a board this wide
// mounted right at a room's exit can't simultaneously clear the room's far
// wall AND the gap's own flanking wall (both constraints land on the same
// axis and conflict at this room depth). Kept under ARCH_DISTANCE_FROM_CURSOR
// so the "Next:" banner is passed before that corridor's own arch.
export const EXIT_BANNER_DISTANCE = 2.5

export interface Vec2 {
  x: number
  z: number
}

function rot90(d: Vec2, clockwise: boolean): Vec2 {
  return clockwise ? { x: -d.z, z: d.x } : { x: d.z, z: -d.x }
}

function yawFromDir(d: Vec2): number {
  return Math.atan2(-d.x, -d.z)
}

/** Evenly-spaced points strictly between `from` and `to` (endpoints excluded), for laying floor chevrons along a path. */
function pointsAlong(from: Vec2, to: Vec2, spacing: number): FloorArrow[] {
  const dist = Math.hypot(to.x - from.x, to.z - from.z)
  const count = Math.max(1, Math.round(dist / spacing))
  const yaw = yawFromDir({ x: to.x - from.x, z: to.z - from.z })
  const points: FloorArrow[] = []
  for (let i = 1; i <= count; i++) {
    const t = i / (count + 1)
    points.push({ x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t, yaw })
  }
  return points
}

function wallAlongX(id: string, z: number, x1: number, x2: number, gap?: [number, number]): WallSegment[] {
  const xStart = Math.min(x1, x2)
  const xEnd = Math.max(x1, x2)
  if (!gap) {
    return [{ id, x: (xStart + xEnd) / 2, z, hx: (xEnd - xStart) / 2, hz: WALL_THICK / 2, height: WALL_HEIGHT }]
  }
  const [gapStart, gapEnd] = gap
  const segments: WallSegment[] = []
  if (gapStart > xStart) {
    segments.push({
      id: `${id}-a`,
      x: (xStart + gapStart) / 2,
      z,
      hx: (gapStart - xStart) / 2,
      hz: WALL_THICK / 2,
      height: WALL_HEIGHT,
    })
  }
  if (xEnd > gapEnd) {
    segments.push({
      id: `${id}-b`,
      x: (gapEnd + xEnd) / 2,
      z,
      hx: (xEnd - gapEnd) / 2,
      hz: WALL_THICK / 2,
      height: WALL_HEIGHT,
    })
  }
  return segments
}

function wallAlongZ(id: string, x: number, z1: number, z2: number, gap?: [number, number]): WallSegment[] {
  const zStart = Math.min(z1, z2)
  const zEnd = Math.max(z1, z2)
  if (!gap) {
    return [{ id, x, z: (zStart + zEnd) / 2, hx: WALL_THICK / 2, hz: (zEnd - zStart) / 2, height: WALL_HEIGHT }]
  }
  const [gapStart, gapEnd] = gap
  const segments: WallSegment[] = []
  if (gapStart > zStart) {
    segments.push({
      id: `${id}-a`,
      x,
      z: (zStart + gapStart) / 2,
      hx: WALL_THICK / 2,
      hz: (gapStart - zStart) / 2,
      height: WALL_HEIGHT,
    })
  }
  if (zEnd > gapEnd) {
    segments.push({
      id: `${id}-b`,
      x,
      z: (gapEnd + zEnd) / 2,
      hx: WALL_THICK / 2,
      hz: (zEnd - gapEnd) / 2,
      height: WALL_HEIGHT,
    })
  }
  return segments
}

/** 18-32m, scaled (log scale, since year gaps between entries span orders of magnitude) to the gap to the previous entry's sortYear. First corridor (out of the entrance) always uses the midpoint length — there's no "previous entry" to compare it to. */
function corridorLengthsFor(entries: Entry[]): number[] {
  const gaps = entries.map((entry, i) => (i === 0 ? null : Math.abs(entry.sortYear - entries[i - 1].sortYear)))
  const logGaps = gaps.filter((g): g is number => g !== null).map((g) => Math.log(Math.max(g, 1)))
  const minLog = Math.min(...logGaps)
  const maxLog = Math.max(...logGaps)
  const span = maxLog - minLog || 1
  return gaps.map((g) => {
    if (g === null) return (MIN_CORRIDOR_LENGTH + MAX_CORRIDOR_LENGTH) / 2
    const t = (Math.log(Math.max(g, 1)) - minLog) / span
    return MIN_CORRIDOR_LENGTH + t * (MAX_CORRIDOR_LENGTH - MIN_CORRIDOR_LENGTH)
  })
}

/**
 * Generates the whole serpentine layout — entrance, alternating-turn corridors and
 * rooms for every entry (in sortYear order), and the exit hall — from the entry
 * list alone. Adding a 5th entry just extends the path; nothing here is per-entry
 * hard-coded.
 */
export function generateLayout(entries: Entry[]): MuseumLayout {
  const sorted = [...entries].sort((a, b) => a.sortYear - b.sortYear)
  const corridorLengths = corridorLengthsFor(sorted)

  const walls: WallSegment[] = []
  const floorSpans: FloorSpan[] = []
  const exhibits: ExhibitPlacement[] = []
  const supportingPanels: SupportingPanelPlacement[] = []
  const doorwayBanners: Banner[] = []
  const exitBanners: Banner[] = []
  const floorArrows: FloorArrow[] = []
  const viewpoints: Viewpoint[] = []
  const corridorContents: CorridorContent[] = []
  // Every banner (doorway/exit/arch), tracked alongside its approach
  // direction so the occlusion check (run once, after all walls exist) can
  // raycast from realistic camera points and push any blocked banner back.
  const occlusionList: OcclusionCheckable[] = []

  // Entrance lobby, fixed, matches Phase 1.
  const ENTRANCE: FloorSpan = { xMin: -5, xMax: 5, zMin: -6, zMax: 2 }
  const ENTRY_DOORWAY: [number, number] = [-2, 2]
  walls.push(...wallAlongX('entrance-back', ENTRANCE.zMax, ENTRANCE.xMin, ENTRANCE.xMax))
  walls.push(...wallAlongZ('entrance-west', ENTRANCE.xMin, ENTRANCE.zMin, ENTRANCE.zMax))
  walls.push(...wallAlongZ('entrance-east', ENTRANCE.xMax, ENTRANCE.zMin, ENTRANCE.zMax))
  walls.push(
    ...wallAlongX('entrance-threshold', ENTRANCE.zMin, ENTRANCE.xMin, ENTRANCE.xMax, ENTRY_DOORWAY),
  )
  floorSpans.push(ENTRANCE)
  viewpoints.push({ key: 'entrance', x: 0, z: -1, yaw: 0 })

  let cursor: Vec2 = { x: 0, z: ENTRANCE.zMin }
  let dirIn: Vec2 = { x: 0, z: -1 }

  sorted.forEach((entry, i) => {
    const corridorLen = corridorLengths[i]
    const roomSize = i === sorted.length - 1 ? LAST_ROOM_SIZE : ROOM_SIZE
    const clockwise = i % 2 === 1 // alternate turn chirality each room, for the zigzag

    // Corridor i: from cursor to roomNear, along dirIn.
    const roomNear: Vec2 = { x: cursor.x + dirIn.x * corridorLen, z: cursor.z + dirIn.z * corridorLen }
    const corridorId = `corridor-${i}`
    if (dirIn.z !== 0) {
      floorSpans.push({
        xMin: cursor.x - CORRIDOR_WIDTH / 2,
        xMax: cursor.x + CORRIDOR_WIDTH / 2,
        zMin: Math.min(cursor.z, roomNear.z),
        zMax: Math.max(cursor.z, roomNear.z),
      })
      walls.push(...wallAlongZ(`${corridorId}-a`, cursor.x - CORRIDOR_WIDTH / 2, cursor.z, roomNear.z))
      walls.push(...wallAlongZ(`${corridorId}-b`, cursor.x + CORRIDOR_WIDTH / 2, cursor.z, roomNear.z))
    } else {
      floorSpans.push({
        xMin: Math.min(cursor.x, roomNear.x),
        xMax: Math.max(cursor.x, roomNear.x),
        zMin: cursor.z - CORRIDOR_WIDTH / 2,
        zMax: cursor.z + CORRIDOR_WIDTH / 2,
      })
      walls.push(...wallAlongX(`${corridorId}-a`, cursor.z - CORRIDOR_WIDTH / 2, cursor.x, roomNear.x))
      walls.push(...wallAlongX(`${corridorId}-b`, cursor.z + CORRIDOR_WIDTH / 2, cursor.x, roomNear.x))
    }
    floorArrows.push(...pointsAlong(cursor, roomNear, FLOOR_ARROW_SPACING))

    // Corridor content — "the connections": an entry arch, a route-map floor strip
    // with waypoint dots, and three alternating-wall panels you pass walking in.
    // Positions only; the actual words come from this entry's corridorIn frontmatter.
    {
      const perp = rot90(dirIn, true)
      const archPos = {
        x: cursor.x + dirIn.x * ARCH_DISTANCE_FROM_CURSOR,
        z: cursor.z + dirIn.z * ARCH_DISTANCE_FROM_CURSOR,
      }
      const panelSides: Array<1 | -1> = [1, -1, 1]
      const panelKeys: CorridorPanel['key'][] = ['whereHeaded', 'whatConnects', 'whyGlobal']
      const panelTs = [0.28, 0.52, 0.76]
      const panelOffset = CORRIDOR_WIDTH / 2 - 0.08
      const panels: CorridorPanel[] = panelTs.map((t, idx) => {
        const side = panelSides[idx]
        const along = { x: cursor.x + dirIn.x * corridorLen * t, z: cursor.z + dirIn.z * corridorLen * t }
        const wallX = along.x + perp.x * panelOffset * side
        const wallZ = along.z + perp.z * panelOffset * side
        // Facing when paused: looking from the corridor centerline toward the wall (i.e. toward -perp*side).
        const facing = { x: -perp.x * side, z: -perp.z * side }
        const text = entry.corridorIn?.[panelKeys[idx]] ?? ''
        return { key: panelKeys[idx], x: wallX, z: wallZ, yaw: yawFromDir({ x: -facing.x, z: -facing.z }), text }
      })
      const prevEntry = i === 0 ? null : sorted[i - 1]
      const waypoints = entry.corridorIn?.waypoints ?? []
      const waypointDots: WaypointDot[] = waypoints.map((wp, idx) => {
        const t = waypoints.length === 1 ? 0.5 : idx / (waypoints.length - 1)
        return {
          name: wp.name,
          x: cursor.x + dirIn.x * corridorLen * (0.12 + t * 0.76),
          z: cursor.z + dirIn.z * corridorLen * (0.12 + t * 0.76),
        }
      })
      occlusionList.push({
        id: `arch-${entry.id}`,
        x: archPos.x,
        z: archPos.z,
        yaw: yawFromDir(dirIn),
        approachDir: dirIn,
        width: BANNER_BOARD_SIZE.width,
        maxApproachDistance: ARCH_DISTANCE_FROM_CURSOR,
      })
      corridorContents.push({
        forKey: entry.id,
        archPosition: { x: archPos.x, z: archPos.z, yaw: yawFromDir(dirIn) },
        archText: entry.corridorIn?.arch ?? entry.corridorIn?.label ?? '',
        routeStart: { ...cursor },
        routeEnd: { ...roomNear },
        waypointDots,
        panels,
        fromYear: prevEntry ? prevEntry.sortYear : null,
        toYear: entry.sortYear,
      })
    }

    // Room i: local frame u = dirIn (depth axis), v = dirOut (perpendicular turn axis).
    const u = dirIn
    const v = rot90(u, clockwise)
    const roomId = `room-${entry.id}`

    // Entry wall (a=0) and far wall (a=roomSize), both spanning b in [-roomSize/2, roomSize/2].
    const entryGap: [number, number] = [-CORRIDOR_WIDTH / 2, CORRIDOR_WIDTH / 2]
    if (u.z !== 0) {
      const entryZ = roomNear.z
      const farZ = roomNear.z + u.z * roomSize
      const xMin = roomNear.x - roomSize / 2
      const xMax = roomNear.x + roomSize / 2
      walls.push(...wallAlongX(`${roomId}-entry`, entryZ, xMin, xMax, [roomNear.x + entryGap[0], roomNear.x + entryGap[1]]))
      walls.push(...wallAlongX(`${roomId}-far`, farZ, xMin, xMax))
      floorSpans.push({ xMin, xMax, zMin: Math.min(entryZ, farZ), zMax: Math.max(entryZ, farZ) })
    } else {
      const entryX = roomNear.x
      const farX = roomNear.x + u.x * roomSize
      const zMin = roomNear.z - roomSize / 2
      const zMax = roomNear.z + roomSize / 2
      walls.push(...wallAlongZ(`${roomId}-entry`, entryX, zMin, zMax, [roomNear.z + entryGap[0], roomNear.z + entryGap[1]]))
      walls.push(...wallAlongZ(`${roomId}-far`, farX, zMin, zMax))
      floorSpans.push({ xMin: Math.min(entryX, farX), xMax: Math.max(entryX, farX), zMin, zMax })
    }

    // Side walls (b = ±roomSize/2), one of which carries the exit doorway toward v.
    // The exit sits just past the wall-mounted display (not at room-center), so the
    // natural path is: walk in, the artifact is straight ahead on the far wall, the
    // way out is just beyond it — not a branch you'd reach before ever seeing it.
    const exitDepth = Math.min(roomSize - WALL_DISPLAY_INSET + 1, roomSize - 0.5)
    const exitPoint: Vec2 = {
      x: roomNear.x + u.x * exitDepth + v.x * (roomSize / 2),
      z: roomNear.z + u.z * exitDepth + v.z * (roomSize / 2),
    }
    const otherSidePoint: Vec2 = {
      x: roomNear.x + u.x * exitDepth - v.x * (roomSize / 2),
      z: roomNear.z + u.z * exitDepth - v.z * (roomSize / 2),
    }
    const sideAId = `${roomId}-side-exit`
    const sideBId = `${roomId}-side-solid`
    const exitGapCenterA = u.x * exitDepth // projection of exit midpoint onto the u-axis, used as the gap center along that wall
    if (v.x !== 0) {
      // side walls run along Z, at fixed x = exitPoint.x / otherSidePoint.x
      const zA1 = roomNear.z
      const zA2 = roomNear.z + u.z * roomSize
      const gapCenterZ = roomNear.z + u.z * exitDepth
      walls.push(
        ...wallAlongZ(sideAId, exitPoint.x, zA1, zA2, [
          gapCenterZ - CORRIDOR_WIDTH / 2,
          gapCenterZ + CORRIDOR_WIDTH / 2,
        ]),
      )
      walls.push(...wallAlongZ(sideBId, otherSidePoint.x, zA1, zA2))
    } else {
      const xA1 = roomNear.x
      const xA2 = roomNear.x + u.x * roomSize
      const gapCenterX = roomNear.x + u.x * exitDepth
      walls.push(
        ...wallAlongX(sideAId, exitPoint.z, xA1, xA2, [
          gapCenterX - CORRIDOR_WIDTH / 2,
          gapCenterX + CORRIDOR_WIDTH / 2,
        ]),
      )
      walls.push(...wallAlongX(sideBId, otherSidePoint.z, xA1, xA2))
    }
    void exitGapCenterA // (kept for readability of the derivation above; gap centers are computed per-branch)

    // Hero exhibit mounted flush against the room's far wall (like a painting or a
    // relic in a wall case) — not floating on a pedestal in the open floor.
    const displayDepth = roomSize - WALL_DISPLAY_INSET
    const displayX = roomNear.x + u.x * displayDepth
    const displayZ = roomNear.z + u.z * displayDepth
    exhibits.push({
      entryId: entry.id,
      x: displayX,
      z: displayZ,
      yaw: yawFromDir(u), // case front faces back toward the doorway (same convention as banners)
      interactRadius: 3.5,
    })

    // A second, smaller wall panel for an entry's supporting (non-hero) image,
    // mounted on the room's solid side wall (the side opposite the exit),
    // facing the centerline — same facing convention as corridor connection panels.
    if (entry.supportingImage) {
      const panelDepth = roomSize * 0.55
      const panelWallInset = 0.1
      const along = { x: roomNear.x + u.x * panelDepth, z: roomNear.z + u.z * panelDepth }
      const panelOffset = roomSize / 2 - panelWallInset
      const facing = { x: v.x, z: v.z }
      supportingPanels.push({
        entryId: entry.id,
        x: along.x - v.x * panelOffset,
        z: along.z - v.z * panelOffset,
        yaw: yawFromDir({ x: -facing.x, z: -facing.z }),
      })
    }

    doorwayBanners.push({
      x: roomNear.x,
      z: roomNear.z,
      yaw: yawFromDir(u),
      lines: [entry.unit, entry.title, `${entry.dateLabel} · ${entry.place}`],
    })
    occlusionList.push({
      id: `doorway-${entry.id}`,
      x: roomNear.x,
      z: roomNear.z,
      yaw: yawFromDir(u),
      approachDir: u,
      width: BANNER_BOARD_SIZE.width,
    })

    // The exit banner's board runs along u (the room's depth axis, same as
    // the wall it's mounted flush against) — if the exit sits close to the
    // room's far wall AND the gap's own flanking wall — two constraints that
    // can't both be satisfied by any position flush on that wall, given this
    // room's depth. Floats the banner a short way into the NEXT corridor
    // instead (same move already proven for the arch below): clear of both,
    // same facing, same meaning ("you're about to leave, here's what's next").
    // The walkable exit point itself (exitPoint — walls, collision, floor
    // arrows, the next corridor's cursor) is untouched.
    const exitBannerPos = { x: exitPoint.x + v.x * EXIT_BANNER_DISTANCE, z: exitPoint.z + v.z * EXIT_BANNER_DISTANCE }

    const next = sorted[i + 1]
    exitBanners.push({
      x: exitBannerPos.x,
      z: exitBannerPos.z,
      yaw: yawFromDir(v),
      lines: next ? [`Next: ${next.shortTitle ?? next.title} · ${next.dateLabel} →`] : ['Exit: What Travelled →'],
    })
    occlusionList.push({
      id: `exit-${entry.id}`,
      x: exitBannerPos.x,
      z: exitBannerPos.z,
      yaw: yawFromDir(v),
      approachDir: v,
      width: BANNER_BOARD_SIZE.width,
      maxApproachDistance: EXIT_BANNER_DISTANCE,
    })

    // Floor signage: a chevron path from the display to the exit doorway,
    // pointing the way onward, so "where am I headed next" is answered
    // underfoot — not a single ambiguous marker.
    floorArrows.push(...pointsAlong({ x: displayX, z: displayZ }, exitPoint, FLOOR_ARROW_SPACING))

    // Guided-tour viewpoint: a fixed distance in front of the wall-mounted display
    // (not a fraction of roomSize), so it's always comfortably inside the exhibit's
    // interact radius regardless of how large a given room is.
    const viewDepth = displayDepth - VIEWPOINT_DISTANCE_FROM_VITRINE
    viewpoints.push({
      key: entry.id,
      x: roomNear.x + u.x * viewDepth,
      z: roomNear.z + u.z * viewDepth,
      yaw: yawFromDir(u),
    })

    cursor = exitPoint
    dirIn = v
  })

  // Exit hall, one more corridor + a simple hall at the end of the path.
  const exitCorridorLen = (MIN_CORRIDOR_LENGTH + MAX_CORRIDOR_LENGTH) / 2
  const exitHallNear: Vec2 = { x: cursor.x + dirIn.x * exitCorridorLen, z: cursor.z + dirIn.z * exitCorridorLen }
  if (dirIn.z !== 0) {
    floorSpans.push({
      xMin: cursor.x - CORRIDOR_WIDTH / 2,
      xMax: cursor.x + CORRIDOR_WIDTH / 2,
      zMin: Math.min(cursor.z, exitHallNear.z),
      zMax: Math.max(cursor.z, exitHallNear.z),
    })
    walls.push(...wallAlongZ('exit-corridor-a', cursor.x - CORRIDOR_WIDTH / 2, cursor.z, exitHallNear.z))
    walls.push(...wallAlongZ('exit-corridor-b', cursor.x + CORRIDOR_WIDTH / 2, cursor.z, exitHallNear.z))
  } else {
    floorSpans.push({
      xMin: Math.min(cursor.x, exitHallNear.x),
      xMax: Math.max(cursor.x, exitHallNear.x),
      zMin: cursor.z - CORRIDOR_WIDTH / 2,
      zMax: cursor.z + CORRIDOR_WIDTH / 2,
    })
    walls.push(...wallAlongX('exit-corridor-a', cursor.z - CORRIDOR_WIDTH / 2, cursor.x, exitHallNear.x))
    walls.push(...wallAlongX('exit-corridor-b', cursor.z + CORRIDOR_WIDTH / 2, cursor.x, exitHallNear.x))
  }
  floorArrows.push(...pointsAlong(cursor, exitHallNear, FLOOR_ARROW_SPACING))
  const exitHallArchPos = {
    x: cursor.x + dirIn.x * ARCH_DISTANCE_FROM_CURSOR,
    z: cursor.z + dirIn.z * ARCH_DISTANCE_FROM_CURSOR,
  }
  occlusionList.push({
    id: 'arch-exit',
    x: exitHallArchPos.x,
    z: exitHallArchPos.z,
    yaw: yawFromDir(dirIn),
    approachDir: dirIn,
    width: BANNER_BOARD_SIZE.width,
    maxApproachDistance: ARCH_DISTANCE_FROM_CURSOR,
  })
  corridorContents.push({
    forKey: 'exit',
    archPosition: {
      x: exitHallArchPos.x,
      z: exitHallArchPos.z,
      yaw: yawFromDir(dirIn),
    },
    archText: 'Four stops, one pattern: people chose what to take',
    routeStart: { ...cursor },
    routeEnd: { ...exitHallNear },
    waypointDots: [],
    panels: [],
    fromYear: null,
    toYear: null,
  })

  const u = dirIn
  const entryGap: [number, number] = [-CORRIDOR_WIDTH / 2, CORRIDOR_WIDTH / 2]
  if (u.z !== 0) {
    const entryZ = exitHallNear.z
    const farZ = exitHallNear.z + u.z * EXIT_HALL_SIZE
    const xMin = exitHallNear.x - EXIT_HALL_SIZE / 2
    const xMax = exitHallNear.x + EXIT_HALL_SIZE / 2
    walls.push(
      ...wallAlongX('exit-hall-entry', entryZ, xMin, xMax, [exitHallNear.x + entryGap[0], exitHallNear.x + entryGap[1]]),
    )
    walls.push(...wallAlongX('exit-hall-far', farZ, xMin, xMax))
    walls.push(...wallAlongZ('exit-hall-west', xMin, entryZ, farZ))
    walls.push(...wallAlongZ('exit-hall-east', xMax, entryZ, farZ))
    floorSpans.push({ xMin, xMax, zMin: Math.min(entryZ, farZ), zMax: Math.max(entryZ, farZ) })
  } else {
    const entryX = exitHallNear.x
    const farX = exitHallNear.x + u.x * EXIT_HALL_SIZE
    const zMin = exitHallNear.z - EXIT_HALL_SIZE / 2
    const zMax = exitHallNear.z + EXIT_HALL_SIZE / 2
    walls.push(
      ...wallAlongZ('exit-hall-entry', entryX, zMin, zMax, [exitHallNear.z + entryGap[0], exitHallNear.z + entryGap[1]]),
    )
    walls.push(...wallAlongZ('exit-hall-far', farX, zMin, zMax))
    walls.push(...wallAlongX('exit-hall-north', zMin, entryX, farX))
    walls.push(...wallAlongX('exit-hall-south', zMax, entryX, farX))
    floorSpans.push({ xMin: Math.min(entryX, farX), xMax: Math.max(entryX, farX), zMin, zMax })
  }

  viewpoints.push({
    key: 'exit',
    x: exitHallNear.x + u.x * (EXIT_HALL_SIZE / 2),
    z: exitHallNear.z + u.z * (EXIT_HALL_SIZE / 2),
    yaw: yawFromDir(u),
  })

  // Exit hall content: a synthesis wall (far wall), bibliography + credits
  // walls (the two side walls), and a readable "end of exhibition" marker
  // near the entrance so the walk never just dead-ends at a blank wall.
  const exitPerp = rot90(u, true)
  const exitWallInset = 0.15
  const exitRoomPanels: ExitRoomPanel[] = [
    {
      key: 'synthesis',
      x: exitHallNear.x + u.x * (EXIT_HALL_SIZE * 0.85),
      z: exitHallNear.z + u.z * (EXIT_HALL_SIZE * 0.85),
      yaw: yawFromDir(u),
    },
    {
      key: 'bibliography',
      x: exitHallNear.x + u.x * (EXIT_HALL_SIZE * 0.5) + exitPerp.x * (EXIT_HALL_SIZE / 2 - exitWallInset),
      z: exitHallNear.z + u.z * (EXIT_HALL_SIZE * 0.5) + exitPerp.z * (EXIT_HALL_SIZE / 2 - exitWallInset),
      yaw: yawFromDir({ x: -exitPerp.x, z: -exitPerp.z }),
    },
    {
      key: 'credits',
      x: exitHallNear.x + u.x * (EXIT_HALL_SIZE * 0.5) - exitPerp.x * (EXIT_HALL_SIZE / 2 - exitWallInset),
      z: exitHallNear.z + u.z * (EXIT_HALL_SIZE * 0.5) - exitPerp.z * (EXIT_HALL_SIZE / 2 - exitWallInset),
      yaw: yawFromDir({ x: exitPerp.x, z: exitPerp.z }),
    },
    {
      key: 'endOfExhibition',
      x: exitHallNear.x + u.x * (EXIT_HALL_SIZE * 0.35),
      z: exitHallNear.z + u.z * (EXIT_HALL_SIZE * 0.35),
      yaw: yawFromDir(u),
    },
  ]

  // Occlusion check, run once against the complete wall list: for every
  // banner, raycast from 5 approach points to its left/center/right against
  // every wall, and push any blocked banner further along its approach path
  // until every ray is clear (linked banners move with it — see above).
  const { positions: resolvedPositions } = resolveBannerOcclusions(occlusionList, walls)
  sorted.forEach((entry, i) => {
    const doorwayPos = resolvedPositions.get(`doorway-${entry.id}`)
    if (doorwayPos) Object.assign(doorwayBanners[i], doorwayPos)
    const archPos = resolvedPositions.get(`arch-${entry.id}`)
    if (archPos) Object.assign(corridorContents[i].archPosition, archPos)
  })
  const exitArchPos = resolvedPositions.get('arch-exit')
  if (exitArchPos) Object.assign(corridorContents[corridorContents.length - 1].archPosition, exitArchPos)

  const bounds: FloorSpan = {
    xMin: Math.min(...floorSpans.map((s) => s.xMin)),
    xMax: Math.max(...floorSpans.map((s) => s.xMax)),
    zMin: Math.min(...floorSpans.map((s) => s.zMin)),
    zMax: Math.max(...floorSpans.map((s) => s.zMax)),
  }

  return {
    walls,
    floorSpans,
    exhibits,
    supportingPanels,
    doorwayBanners,
    exitBanners,
    floorArrows,
    viewpoints,
    corridorContents,
    exitRoomPanels,
    bounds,
    playerSpawn: { x: 0, z: 0, yaw: 0 },
  }
}
