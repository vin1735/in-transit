import { describe, expect, it } from 'vitest'
import { museumLayout } from './museum'
import { approachCameraPositions, isBannerClear, type Vec2 } from './occlusion'
import { BANNER_BOARD_SIZE } from './textMetrics'
import { ARCH_DISTANCE_FROM_CURSOR, EXIT_BANNER_DISTANCE } from './layout'

// Inverse of yawFromDir (layout.ts): recovers the approach direction a banner
// was oriented to face, from its yaw alone — every banner in this project is
// built from exactly that convention, so this holds for all of them.
function approachDirFromYaw(yaw: number): Vec2 {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) }
}

describe('banner occlusion', () => {
  it('every doorway banner is unoccluded from its approach path', () => {
    for (const b of museumLayout.doorwayBanners) {
      const cams = approachCameraPositions(b, approachDirFromYaw(b.yaw))
      expect(isBannerClear(cams, b, b.yaw, BANNER_BOARD_SIZE.width, museumLayout.walls)).toBe(true)
    }
  })

  it('every exit banner is unoccluded from its approach path', () => {
    for (const b of museumLayout.exitBanners) {
      const cams = approachCameraPositions(b, approachDirFromYaw(b.yaw), EXIT_BANNER_DISTANCE)
      expect(isBannerClear(cams, b, b.yaw, BANNER_BOARD_SIZE.width, museumLayout.walls)).toBe(true)
    }
  })

  it('every corridor arch is unoccluded from its approach path', () => {
    for (const c of museumLayout.corridorContents) {
      if (!c.archText) continue
      const pos = c.archPosition
      const cams = approachCameraPositions(pos, approachDirFromYaw(pos.yaw), ARCH_DISTANCE_FROM_CURSOR)
      expect(isBannerClear(cams, pos, pos.yaw, BANNER_BOARD_SIZE.width, museumLayout.walls)).toBe(true)
    }
  })
})
