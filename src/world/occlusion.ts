import type { WallSegment } from './layout'

export interface Vec2 {
  x: number
  z: number
}

/** 2D segment-vs-axis-aligned-rectangle intersection (walls are AABBs in the
 * x/z plane; every banner height sits well under WALL_HEIGHT, so a 2D check
 * is equivalent to a real 3D raycast here — any wall that blocks the top-down
 * line also blocks the actual sightline, since it's a full-height slab). */
function segmentIntersectsWall(p1: Vec2, p2: Vec2, wall: WallSegment, margin = 0.05): boolean {
  const xMin = wall.x - wall.hx - margin
  const xMax = wall.x + wall.hx + margin
  const zMin = wall.z - wall.hz - margin
  const zMax = wall.z + wall.hz + margin

  // Liang-Barsky segment-vs-AABB clipping.
  const dx = p2.x - p1.x
  const dz = p2.z - p1.z
  let tMin = 0
  let tMax = 1
  const clip = (p: number, q: number): boolean => {
    if (p === 0) return q >= 0
    const r = q / p
    if (p < 0) {
      if (r > tMax) return false
      if (r > tMin) tMin = r
    } else {
      if (r < tMin) return false
      if (r < tMax) tMax = r
    }
    return true
  }
  if (!clip(-dx, p1.x - xMin)) return false
  if (!clip(dx, xMax - p1.x)) return false
  if (!clip(-dz, p1.z - zMin)) return false
  if (!clip(dz, zMax - p1.z)) return false
  return tMin <= tMax
}

/** The two side-edge points of a banner board, as seen from above — a
 * vertical board's top-down footprint is a line segment, so these two points
 * (plus the center) stand in for "the board's four corners." */
export function boardEdges(center: Vec2, yaw: number, width: number): [Vec2, Vec2] {
  const halfW = width / 2
  const ex = Math.cos(yaw) * halfW
  const ez = -Math.sin(yaw) * halfW
  return [
    { x: center.x - ex, z: center.z - ez },
    { x: center.x + ex, z: center.z + ez },
  ]
}

/** Checks whether every ray, from every camera sample point to every board
 * corner, is unobstructed by any wall. */
export function isBannerClear(
  cameraPositions: Vec2[],
  boardCenter: Vec2,
  boardYaw: number,
  boardWidth: number,
  walls: WallSegment[],
): boolean {
  const [left, right] = boardEdges(boardCenter, boardYaw, boardWidth)
  const targets = [left, boardCenter, right]
  for (const cam of cameraPositions) {
    for (const target of targets) {
      for (const wall of walls) {
        if (segmentIntersectsWall(cam, target, wall)) return false
      }
    }
  }
  return true
}

/** 5 points back along the approach direction (the direction a visitor walks
 * IN, i.e. opposite of where they're headed) from the banner, spread between
 * 25% and 100% of maxDistance (default 8m, i.e. the original fixed 2-8m).
 * A banner positioned only a few metres into its own corridor/room needs a
 * smaller maxDistance — otherwise "5 camera positions along the approach"
 * stops meaning "realistic places a walking visitor would stand" and starts
 * meaning "back inside whatever space came before this one," which isn't the
 * same banner's approach at all. */
export function approachCameraPositions(boardCenter: Vec2, approachDir: Vec2, maxDistance = 8): Vec2[] {
  const fractions = [0.25, 0.45, 0.65, 0.85, 1]
  const len = Math.hypot(approachDir.x, approachDir.z) || 1
  const ux = approachDir.x / len
  const uz = approachDir.z / len
  return fractions.map((f) => {
    const d = f * maxDistance
    return { x: boardCenter.x - ux * d, z: boardCenter.z - uz * d }
  })
}

export interface OcclusionCheckable {
  id: string
  x: number
  z: number
  yaw: number
  /** Direction a visitor walks IN when approaching this banner (world-space, need not be unit length). */
  approachDir: Vec2
  width: number
  /** Caps how far back camera samples reach (default 8m) — set this to how
   * far this banner actually sits from the start of its own corridor/room
   * when that's less than 8m, so samples don't bleed into the PREVIOUS
   * space (a different room, say) that a visitor approaching THIS banner
   * along THIS path wouldn't realistically be standing in. */
  maxApproachDistance?: number
}

/**
 * For each banner, samples 5 camera positions along its approach path and
 * raycasts to its left/center/right against every wall. If any ray is
 * blocked, pushes the banner further along the approach direction (away from
 * the camera, i.e. deeper into the room/corridor) and retries, up to a cap.
 *
 * This only suits banners that genuinely float clear of nearby walls along
 * their whole approach (the corridor arch, which hangs in open corridor
 * space) — a banner mounted flush in a doorway gap can have a real clearance
 * problem from the wall it's mounted on, which pushing along approachDir
 * can't fix (that axis runs straight into the corridor beyond the gap, not
 * away from the obstruction); those get a direct positional correction in
 * layout.ts instead, not this generic resolver.
 *
 * Returns the corrected {x, z} for every banner id that needed moving, plus
 * a log of what moved and by how much (for FIXLOG/disclosure purposes).
 */
export function resolveBannerOcclusions(
  banners: OcclusionCheckable[],
  walls: WallSegment[],
  opts: { stepMeters?: number; maxSteps?: number } = {},
): { positions: Map<string, Vec2>; moved: { id: string; distance: number }[] } {
  const step = opts.stepMeters ?? 0.5
  const maxSteps = opts.maxSteps ?? 12
  const positions = new Map<string, Vec2>(banners.map((b) => [b.id, { x: b.x, z: b.z }]))
  const moved: { id: string; distance: number }[] = []

  for (const banner of banners) {
    let pos = positions.get(banner.id)!
    let distance = 0
    const len = Math.hypot(banner.approachDir.x, banner.approachDir.z) || 1
    const ux = banner.approachDir.x / len
    const uz = banner.approachDir.z / len

    for (let i = 0; i < maxSteps; i++) {
      const cams = approachCameraPositions(pos, banner.approachDir, banner.maxApproachDistance)
      if (isBannerClear(cams, pos, banner.yaw, banner.width, walls)) break
      pos = { x: pos.x + ux * step, z: pos.z + uz * step }
      distance += step
      positions.set(banner.id, pos)
    }
    if (distance > 0) moved.push({ id: banner.id, distance })
  }
  return { positions, moved }
}
