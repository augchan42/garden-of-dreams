import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { chromium } from 'playwright'

const server = await createServer({ server: { host: '127.0.0.1', port: 5297, strictPort: true } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const errors = []
  await mkdir('captures', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1410, height: 600 } })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  // Stop the render loop, then drive the same simulation deterministically.
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.evaluate(async () => {
    const { advance } = await import('/main.js')
    const { render } = await import('/render.js')
    const { ground } = await import('/route.js')
    window.sim = (seconds) => {
      let s
      for (let i = 0; i < Math.max(1, seconds * 60); i++) {
        s = advance(1 / 60)
        if (ground(s.x, s.z) === null) throw Error('Off path ' + JSON.stringify(s))
      }
      render(s.clock)
      return s
    }
  })
  await page.waitForTimeout(1650)
  async function shot(name, seconds) {
    const state = await page.evaluate((t) => window.sim(t), seconds)
    await page.waitForTimeout(350)
    console.log(name, state.index, state.x.toFixed(2), state.z.toFixed(2), state.following)
    await page.screenshot({ path: 'captures/' + name + '.jpg', quality: 95, animations: 'disabled' })
    return state
  }
  await shot('opening', 1)
  await page.keyboard.press('g')
  await page.keyboard.press('m')
  await shot('pavilion', 10)
  await page.keyboard.press('g')
  const paused = await page.evaluate(() => window.sim(0.4))
  assert.equal(paused.following, false)
  await page.keyboard.press('g')
  await shot('grave', 14)
  await shot('arch', 11)
  await shot('bridge', 10)
  await shot('gate', 6)
  await shot('bells', 9)
  await shot('tea', 17)
  await shot('return', 8)
  const end = await shot('home', 14)
  assert.equal(end.following, false)
  assert.ok(Math.abs(end.z - 16.98) < 0.1)
  assert.match(await page.locator('#verse').textContent(), /who will bury me/)
  await page.keyboard.down('w')
  const manual = await shot('manual', 2)
  await page.keyboard.up('w')
  assert.ok(manual.z < 13)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(240)
  await shot('portrait', 1)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
