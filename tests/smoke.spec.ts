import { test, expect } from '@playwright/test'

const ENTRY_IDS = ['ea-nasir-copper', 'scythian-comb', 'great-mosque-cordoba', 'mongol-yam']

// The scene does real synchronous setup (SDF font atlases, scene-graph build) on
// first mount. Playwright's keyboard.down() sends exactly one keydown and then
// holds the key down at the CDP level — it does not simulate OS auto-repeat the
// way a real held key does — so a keydown sent before that setup finishes (or
// during any later jank) can be silently missed with nothing to retry it, with
// no repeat to recover it. Settle before the first key interaction, and see
// walkUntilVisible() below for why walking uses pulses, not one long hold.
const SCENE_SETTLE_MS = 6000

/** Walks forward in short up/down pulses (not one keyboard.down()-held-for-N-ms)
 * until `locator` appears or `maxMs` elapses. Pulses guarantee a fresh keydown
 * event periodically — resilient to a single missed event the way a real held
 * key's OS auto-repeat is — and polling for the actual UI state is more robust
 * than a fixed sleep against WebKit's more variable frame timing in this
 * environment. Explicit up+down (not redundant down() calls) because WebKit's
 * automation protocol doesn't fire a fresh keydown for a second down() on an
 * already-pressed key the way Chromium does. */
async function walkUntilVisible(
  page: import('@playwright/test').Page,
  locator: ReturnType<import('@playwright/test').Page['locator']>,
  maxMs: number,
) {
  const stepMs = 200
  for (let elapsed = 0; elapsed < maxMs; elapsed += stepMs) {
    if (await locator.isVisible().catch(() => false)) return
    await page.keyboard.down('KeyW')
    await page.waitForTimeout(stepMs)
    await page.keyboard.up('KeyW')
  }
}

test('loads, enters, walks, reads an exhibit, closes, and Reader Mode lists all entries', async ({ page }) => {
  test.setTimeout(90_000)
  const consoleErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  await page.goto('/')
  await expect(page.getByRole('button', { name: /enter the museum/i })).toBeVisible()
  await page.getByRole('button', { name: /enter the museum/i }).click({ force: true })
  await page.waitForTimeout(SCENE_SETTLE_MS)

  // Walk forward until the first room's exhibit prompt appears (no turning
  // required to reach it) — bounded, but event-driven rather than a fixed
  // sleep, so it isn't sensitive to exactly how long the walk takes. Matched
  // on the entry title specifically — a generic "Press" locator would also
  // match a corridor connection-panel prompt passed along the way, which has
  // no citation and would fail the next assertion.
  const readyPrompt = page.locator('text=Letter from a Babylonian Copper Merchant')
  await walkUntilVisible(page, readyPrompt, 25_000)
  await expect(readyPrompt).toBeVisible({ timeout: 2000 })

  await page.keyboard.press('KeyE')
  await expect(page.locator('h1')).toBeVisible({ timeout: 5000 })
  await expect(page.getByTestId('citation')).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(page.locator('h1')).toHaveCount(0)

  await page.goto('/#/read')
  for (const id of ENTRY_IDS) {
    await expect(page.locator(`#${id}`)).toBeAttached()
  }
  await expect(page.locator('text=The connection').first()).toBeVisible()

  expect(consoleErrors, `console errors: ${consoleErrors.join('; ')}`).toEqual([])
})

test('every exhibit deep-links correctly with full content', async ({ page }) => {
  for (const id of ENTRY_IDS) {
    await page.goto(`/#/exhibit/${id}`)
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByTestId('citation')).toBeVisible()
    await page.keyboard.press('Escape')
  }
})

test('skip-glide walks the whole museum, verifying each stop and taking a baseline screenshot', async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000)
  const consoleErrors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  await page.goto('/')
  await page.getByRole('button', { name: /enter the museum/i }).click({ force: true })
  await page.waitForTimeout(SCENE_SETTLE_MS)

  const stops = [
    { name: 'room-1-ur', banner: 'Letter from a Babylonian Copper Merchant' },
    { name: 'room-2-solokha', banner: 'The Golden Comb with Battle Scene' },
    { name: 'room-3-cordoba', banner: 'Great Mosque of Córdoba' },
    { name: 'room-4-yam', banner: 'Marco Polo' },
    { name: 'exit-hall', banner: null },
  ]
  for (const stop of stops) {
    await page.keyboard.press('Period')
    // Corridor transit (up to ~11s) + three 2.5s panel pauses + settle.
    await page.waitForTimeout(20_000)
    if (stop.banner) {
      await expect(page.locator(`text=${stop.banner}`).first()).toBeVisible({ timeout: 5000 })
    }
    await page.screenshot({ path: `tests/baseline/${testInfo.project.name}-${stop.name}.png` })
  }

  expect(consoleErrors, `console errors: ${consoleErrors.join('; ')}`).toEqual([])
})
