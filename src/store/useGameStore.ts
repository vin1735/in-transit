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
}

export const useGameStore = create<GameState>((set) => ({
  activeExhibitId: null,
  openExhibit: (id) => set({ activeExhibitId: id }),
  closeExhibit: () => set({ activeExhibitId: null }),
  pointerLocked: false,
  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  nearbyExhibitId: null,
  setNearbyExhibitId: (id) => set({ nearbyExhibitId: id }),
  sprinting: false,
  setSprinting: (sprinting) => set({ sprinting }),
  hasEntered: false,
  setHasEntered: (entered) => set({ hasEntered: entered }),
}))
