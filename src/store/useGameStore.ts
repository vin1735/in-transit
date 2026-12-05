import { create } from 'zustand'

interface GameState {
  activeExhibitId: string | null
  openExhibit: (id: string) => void
  closeExhibit: () => void
  pointerLocked: boolean
  setPointerLocked: (locked: boolean) => void
  nearbyExhibitId: string | null
  setNearbyExhibitId: (id: string | null) => void
  sprinting: boolean
  setSprinting: (sprinting: boolean) => void
  hasEntered: boolean
  setHasEntered: (entered: boolean) => void
  minimapOpen: boolean
  toggleMinimap: () => void
  helpOpen: boolean
  toggleHelp: () => void
  playerPosition: { x: number; z: number; yaw: number }
  setPlayerPosition: (p: { x: number; z: number; yaw: number }) => void
  /** Timestamp (Date.now()) of the last exhibit-panel close — floor arrows near
   * the visitor brighten and the HUD hints "Follow the yellow arrows" for 3s after. */
  arrowPulseAt: number | null
}

export const useGameStore = create<GameState>((set) => ({
  activeExhibitId: null,
  openExhibit: (id) => set({ activeExhibitId: id }),
  closeExhibit: () => set({ activeExhibitId: null, arrowPulseAt: Date.now() }),
  pointerLocked: false,
  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  nearbyExhibitId: null,
  setNearbyExhibitId: (id) => set({ nearbyExhibitId: id }),
  sprinting: false,
  setSprinting: (sprinting) => set({ sprinting }),
  hasEntered: false,
  setHasEntered: (entered) => set({ hasEntered: entered }),
  minimapOpen: false,
  toggleMinimap: () => set((s) => ({ minimapOpen: !s.minimapOpen })),
  helpOpen: false,
  toggleHelp: () => set((s) => ({ helpOpen: !s.helpOpen })),
  playerPosition: { x: 0, z: 0, yaw: 0 },
  setPlayerPosition: (p) => set({ playerPosition: p }),
  arrowPulseAt: null,
}))
