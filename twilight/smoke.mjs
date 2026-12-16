import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { palaceWalk, palaceGate } from './palace-walk.mjs'
import { marketWalk, marketGate } from './market-walk.mjs'
import { crossing } from './crossing.mjs'
import { travelerWalk } from './traveler-walk.mjs'
import { homeWalk } from './home-walk.mjs'

const server = await createServer({ server: { host: '127.0.0.1', port: 5297, strictPort: true } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const errors = []
  await mkdir('captures', { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1410, height: 600 } })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /Music unavailable|Using muffled voices/.test(m.text())) errors.push(m.text())
  })
  // Stop the render loop, then drive the same simulation deterministically.
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0
    // Only observe the real browser audio graph. Don't fake the audio clock.
    const start = AudioBufferSourceNode.prototype.start
    window.attacks = []
    // Both an oscillator and a slice of a voice bank can speak a line.
    const startTone = OscillatorNode.prototype.start
    window.lines = []
    function listen(source, kind, offset, duration) {
      const line = { kind, ended: false, offset, duration }
      window.lines.push(line)
      source.addEventListener('ended', () => (line.ended = true), { once: true })
    }
    OscillatorNode.prototype.start = function (...args) {
      if (this.type === 'custom') listen(this, 'brass')
      return startTone.apply(this, args)
    }
    AudioBufferSourceNode.prototype.start = function (when, offset, ...args) {
      if (args[0] > 0) listen(this, 'clip', offset, args[0])
      else if (this.buffer?.duration > 80) {
        window.audio = this.context
        window.attacks.push({ delay: when - this.context.currentTime, offset })
      }
      return start.call(this, when, offset, ...args)
    }
  })
  async function loadGarden() {
    await page.goto(server.resolvedUrls.local[0])
    await page.evaluate(async () => {
      const { advance } = await import('/main.js')
      const { render } = await import('/render.js')
      const { ground } = await import('/route.js')
      window.simulateStep = () => advance(1 / 60)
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
  }
  async function shot(name, seconds) {
    const state = await page.evaluate((t) => window.sim(t), seconds)
    await page.waitForTimeout(350)
    console.log(name, state.index, state.x.toFixed(2), state.z.toFixed(2), state.following)
    await page.screenshot({
      path: 'captures/' + name + '.jpg',
      quality: 95,
      animations: 'disabled',
    })
    return state
  }
  if (!process.argv.includes('--market') && !process.argv.includes('--palace')) {
    await loadGarden()
    await shot('opening', 1)
    await page.evaluate(() => document.body.classList.add('playing'))
    await page.addStyleTag({ content: 'body.poster > :not(canvas){visibility:hidden}' })
    await page.evaluate(() => document.body.classList.add('poster'))
    await page.screenshot({ path: 'captures/poster.jpg', quality: 97, animations: 'disabled' })
    await page.evaluate(() => document.body.classList.remove('poster'))
    await page.keyboard.press('g')
    await page.waitForFunction(() => window.attacks.length > 1, null, { polling: 100 })
    await page.keyboard.press('m')
    await shot('pavilion', 10)
    assert.equal(await page.evaluate(() => window.audio.state), 'suspended')
    await page.keyboard.press('g')
    const paused = await page.evaluate(() => window.sim(0.4))
    assert.equal(paused.following, false)
    await page.keyboard.press('g')
    await shot('grave', 14)
    await shot('arch', 11)
    await shot('bridge', 10)
    await shot('gate', 6)
    const bamboo = await shot('bells', 9)
    assert.match(await page.locator('#action').textContent(), /Play the chimes/)
    await page.keyboard.press('m')
    await page.keyboard.press('e')
    await page.evaluate(() => window.sim(0.85))
    for (const key of ['1', '3', '4']) await page.keyboard.press(key)
    const music = await shot('chimes', 0.12)
    assert.equal(music.index, bamboo.index)
    assert.equal(music.pause, bamboo.pause)
    assert.match(await page.locator('#verse').textContent(), /Play three notes/)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(230)
    await page.evaluate(() => window.sim(0.1))
    await page.mouse.move(63, 380)
    await page.mouse.down()
    await page.mouse.move(342, 380, { steps: 12 })
    await page.mouse.up()
    await shot('chimes-portrait', 0.1)
    const hits = await page.evaluate(async () => {
      const { uniforms } = await import('/render.js')
      return uniforms.strikes.value.filter((t) => t >= 0).length
    })
    assert.ok(hits >= 7)
    // The last five notes come back in the flute's sample range. The final
    // one starts 1.84 seconds ahead, beyond the score's lookahead window.
    await page.waitForFunction(
      () => window.attacks.some(({ delay, offset }) => delay > 1.7 && offset > 24 && offset < 40),
      null,
      { polling: 100, timeout: 5000 },
    )
    await page.locator('#action').dispatchEvent('click')
    await page.keyboard.press('m')
    await page.setViewportSize({ width: 1410, height: 600 })
    await page.waitForTimeout(230)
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
    await page.keyboard.press('g')
    for (const [i, name] of ['butterflies', 'jade', 'crane', 'kite', 'lock', 'dew'].entries()) {
      const state = await page.evaluate(() => {
        for (let i = 0; i < 7000; i++) {
          const state = window.simulateStep()
          if (document.querySelector('#action.secret:not([hidden])')) return state
        }
        throw Error('Missed secret')
      })
      console.log(name, state.x, state.z)
      if (i === 0) await page.locator('#action').dispatchEvent('click')
      else await page.keyboard.press('e')
      await shot(name, 1.55)
      if (name === 'butterflies') {
        assert.match(await page.locator('#verse .mandarin').textContent(), /帕子.*噓/)
        assert.match(await page.locator('#verse .translation').textContent(), /handkerchief.*outside/)
        assert.equal(await page.evaluate(() => window.lines.length), 0, 'Muted discovery')
        await page.evaluate(() => {
          document.querySelector('#verse .replay-line').click()
          // Let two seconds of the scene pass while the first recording decodes.
          window.sim(2)
        })
        await page.waitForFunction(() => window.lines.length === 1, null, { polling: 30 })
        await page.evaluate(() => window.sim(3.75))
        assert.equal(await page.locator('#verse.bilingual').count(), 1, 'Late replay stays visible')
        assert.equal(await page.evaluate(() => window.lines[0].kind), 'clip')
        await page.keyboard.press('m')
      }
      if (name === 'jade') assert.equal(await page.locator('.replay-line').count(), 0)
      if (name === 'crane') {
        await shot('ascent', 0.95)
        await shot('soaring', 1.31)
        await page.setViewportSize({ width: 390, height: 844 })
        await page.waitForTimeout(200)
        await shot('soaring-portrait', 0.18)
        await shot('couplet', 1.42)
        await page.setViewportSize({ width: 1280, height: 800 })
      }
      await page.keyboard.press('b')
      assert.equal(await page.locator('#entries .read').count(), i + 1)
      const t = await page.evaluate(() => window.sim(0.2).clock)
      assert.equal(await page.evaluate(() => window.sim(0.3).clock), t)
      if (i === 3) assert.equal(await page.locator('#entries section').count(), 5)
      if (i === 2) {
        assert.match(await page.locator('#verse').textContent(), /冷月葬花魂/)
        await page.locator('#entries button').last().dispatchEvent('click')
        assert.equal(await page.locator('#sound.on').count(), 1)
        await page.keyboard.press('m')
        assert.equal(await page.locator('#sound.on').count(), 0)
      }
      if (i === 5) await page.screenshot({ path: 'captures/notes.jpg' })
      await page.keyboard.press('Escape')
      await page.waitForTimeout(70)
      if (i === 0) await page.setViewportSize({ width: 1280, height: 800 })
    }
    await loadGarden()
    await crossing(page, shot)
    await loadGarden()
    await travelerWalk(page, shot)
    await loadGarden()
    await homeWalk(page, shot)
  }
  if (!process.argv.includes('--palace')) {
    await loadGarden()
    await marketWalk(page, shot)
    await loadGarden()
    await marketGate(page, shot)
    if (process.argv.includes('--portrait')) {
      await loadGarden()
      await marketWalk(page, shot, true)
    }
  }
  if (!process.argv.includes('--market')) {
    await loadGarden()
    await palaceWalk(page, shot)
    await loadGarden()
    await palaceGate(page, shot)
    if (process.argv.includes('--portrait')) {
      await loadGarden()
      await palaceWalk(page, shot, true)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
