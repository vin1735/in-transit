import { useEffect, useRef } from 'react'

const TRACKED_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'KeyE',
  'Enter',
  'Escape',
  'KeyN',
  'BracketRight',
  'KeyB',
  'BracketLeft',
  'KeyM',
  'KeyH',
  'Slash',
])

export type KeyState = Record<string, boolean>

export function useKeyboard() {
  const keys = useRef<KeyState>({})

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (TRACKED_KEYS.has(e.code)) {
        keys.current[e.code] = true
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if (TRACKED_KEYS.has(e.code)) {
        keys.current[e.code] = false
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  return keys
}
