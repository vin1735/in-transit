import type { WallSegment } from '../world/layout'

/** Resolve a circle (player, radius r) against a set of axis-aligned wall boxes in the XZ plane. */
export function resolveCollisions(x: number, z: number, radius: number, walls: WallSegment[]): { x: number; z: number } {
  let px = x
  let pz = z

  for (const wall of walls) {
    const minX = wall.x - wall.hx - radius
    const maxX = wall.x + wall.hx + radius
    const minZ = wall.z - wall.hz - radius
    const maxZ = wall.z + wall.hz + radius

    if (px <= minX || px >= maxX || pz <= minZ || pz >= maxZ) continue

    // Inside the expanded box — push out along the axis of least penetration.
    const penLeft = px - minX
    const penRight = maxX - px
    const penTop = pz - minZ
    const penBottom = maxZ - pz
    const minPen = Math.min(penLeft, penRight, penTop, penBottom)

    if (minPen === penLeft) px = minX
    else if (minPen === penRight) px = maxX
    else if (minPen === penTop) pz = minZ
    else pz = maxZ
  }

  return { x: px, z: pz }
}
