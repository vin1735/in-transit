export interface WallSegment {
  id: string
  x: number
  z: number
  hx: number
  hz: number
  height: number
}

export interface ExhibitPlacement {
  entryId: string
  x: number
  z: number
  interactRadius: number
}

const WALL_HEIGHT = 5.5
const WALL_THICK = 0.3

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

// Phase-1 greybox: one entrance lobby, one corridor, one room (Solokha / Entry 2).
// Full serpentine layout generated from the entry list arrives in Phase 2.

export const ENTRANCE = { xMin: -5, xMax: 5, zMin: -6, zMax: 2 }
export const CORRIDOR = { xMin: -2, xMax: 2, zMin: -30, zMax: -6 }
export const ROOM = { xMin: -7, xMax: 7, zMin: -44, zMax: -30 }
const DOORWAY: [number, number] = [-2, 2]

export const walls: WallSegment[] = [
  ...wallAlongX('entrance-back', ENTRANCE.zMax, ENTRANCE.xMin, ENTRANCE.xMax),
  ...wallAlongZ('entrance-west', ENTRANCE.xMin, ENTRANCE.zMin, ENTRANCE.zMax),
  ...wallAlongZ('entrance-east', ENTRANCE.xMax, ENTRANCE.zMin, ENTRANCE.zMax),
  ...wallAlongX('entrance-corridor-threshold', CORRIDOR.zMax, ENTRANCE.xMin, ENTRANCE.xMax, DOORWAY),
  ...wallAlongZ('corridor-west', CORRIDOR.xMin, CORRIDOR.zMin, CORRIDOR.zMax),
  ...wallAlongZ('corridor-east', CORRIDOR.xMax, CORRIDOR.zMin, CORRIDOR.zMax),
  ...wallAlongX('corridor-room-threshold', ROOM.zMax, ROOM.xMin, ROOM.xMax, DOORWAY),
  ...wallAlongX('room-north', ROOM.zMin, ROOM.xMin, ROOM.xMax),
  ...wallAlongZ('room-west', ROOM.xMin, ROOM.zMin, ROOM.zMax),
  ...wallAlongZ('room-east', ROOM.xMax, ROOM.zMin, ROOM.zMax),
]

export const floorSpans = [ENTRANCE, CORRIDOR, ROOM]

export const exhibits: ExhibitPlacement[] = [
  { entryId: 'scythian-comb', x: 0, z: -39, interactRadius: 3 },
]

// yaw 0 faces -Z (forward into the museum), matching the default Three.js camera look direction
export const playerSpawn = { x: 0, z: 0, yaw: 0 }
