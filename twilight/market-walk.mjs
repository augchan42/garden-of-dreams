import assert from 'node:assert/strict'
import { recording } from './voices/timing.js'

async function hear(page, count, actor = 'moon') {
  await page.waitForFunction((n) => window.lines.length >= n, count, { polling: 30, timeout: 4000 })
  const lines = await page.evaluate(() => window.lines)
  assert.equal(lines.length, count)
  const last = lines.at(-1)
  assert.equal(last.kind, 'clip')
  const words = await page.locator('#words .translation').textContent()
  const take = recording(actor, words)
  assert.deepEqual([last.offset, last.duration], take.zh)
  assert.equal(
    await page.locator('#words [lang="zh-Hant"]').textContent(),
    take.phrases.map(([zh]) => zh).join(''),
  )
}

export async function marketWalk(page, shot, portrait = false) {
  const click = (id) => page.locator('#' + id).dispatchEvent('click')
  const key = (k) => page.keyboard.press(k)
  const step = (t) => page.evaluate((dt) => window.sim(dt), t)
  const prefix = portrait ? 'fox-mobile-' : 'fox-'
  async function check(name, t, mode) {
    const state = await shot(prefix + name, t)
    assert.equal(state.market, mode, name)
    return state
  }
  const viewport = portrait ? { width: 390, height: 844 } : { width: 1366, height: 768 }
  // Resizing clears the WebGL canvas. Wait for the game's resize handler
  // before drawing the next frame with the render loop stopped.
  async function resize(size) {
    await page.setViewportSize(size)
    await page.waitForFunction(
      () => document.querySelector('canvas').width === innerWidth,
      null,
      { polling: 30, timeout: 2000 },
    )
  }
  await resize(viewport)
  await shot(prefix + 'opening', 0.7)
  await click('night')
  await check('street', 1.52, 'lane')
  await key('e')
  await check('moon', 3.56, 'offer')
  await hear(page, 1)
  if (portrait) {
    await resize({ width: 320, height: 568 })
    await check('narrow', 0.12, 'offer')
    const panel = await page.locator('#dialogue').boundingBox()
    assert.ok(panel.y > 284, 'The longest caption must leave the fox’s face visible')
    await resize(viewport)
  }
  await key('b')
  await page.waitForFunction(() => window.lines[0].ended, null, { polling: 50, timeout: 1000 })
  assert.equal(await page.locator('#market-notes .read').count(), 0)
  const paused = (await step(0.3)).clock
  assert.equal((await step(1.2)).clock, paused)
  await key('b')
  await key('2')
  await check('moon-reply', 1.022, 'reply')
  await click('second')
  await check('bath', 2.67, 'offer')
  assert.equal(await page.evaluate(() => window.lines.length), 2, 'Bath narration stays silent')
  assert.match(await page.locator('#words').textContent(), /capybara/)
  await click('first')
  await check('tangerine', 1.94, 'soak')
  await step(1.42)
  await click('action')
  await check('dream', 3.61, 'offer')
  await hear(page, 3, 'dream')
  await click('first')
  await check('dream-reply', 0.791, 'reply')
  await hear(page, 4, 'dream')
  await key('e')
  await check('memory', 3.61, 'offer')
  await key('1')
  await check('memory-reply', 0.8, 'reply')
  await key('e')
  await check('shadows', 4.7, 'play')
  await check('solo', 6.188, 'play')
  assert.deepEqual(
    await page.evaluate(() => window.lines.map((item) => item.kind)),
    Array(6).fill('clip'),
  )
  await check('after', 9.77, 'after')
  await click('action')
  await check('overhead', 2.9, 'rise')
  await check('terrace', 2.477, 'rise')
  await check('tea', 3.06, 'tea')
  assert.equal(await page.evaluate(() => window.lines.length), 8, 'Musician and tea keeper')
  await click('action')
  await check('two-cups', 1.377, 'drink')
  await check('release', 8.04, 'sky')
  await key('b')
  await shot(prefix + 'notes', 0.121)
  assert.equal(await page.locator('#market-notes .read').count(), 6)
  await page.evaluate(() => {
    window.attacks = []
  })
  await page.getByRole('button', { name: 'Play music for The citrus bath' }).dispatchEvent('click')
  await page.waitForFunction(() => window.attacks.some((a) => a.delay > 3.21), null, {
    polling: 100,
    timeout: 5000,
  })
  await key('m')
  assert.equal(await page.locator('#sound.on').count(), 0)
  await page.evaluate(() => {
    window.attacks = []
  })
  await page.getByRole('button', { name: 'Play music for Nine shadows' }).dispatchEvent('click')
  await page.waitForFunction(() => window.attacks.some((a) => a.delay > 15), null, {
    polling: 100,
    timeout: 5000,
  })
  assert.equal(await page.locator('#sound.on').count(), 1)
  await key('b')
  await key('e')
  assert.equal((await step(7.52)).market, 'lane')
  await key('g')
  const back = await step(0.1)
  assert.equal(back.market, undefined)
  assert.equal(back.z, 16.98)
  assert.equal(await page.locator('body.playing').count(), 0)
  await click('night')
  await step(0.93)
  await page.keyboard.down('w')
  await step(1.97)
  await page.keyboard.up('w')
  // Aim a real pointer at the merchant to trade again, out of order.
  if (portrait) {
    await page.keyboard.down('ArrowRight')
    await step(0.298)
    await page.keyboard.up('ArrowRight')
  }
  const point = await page.evaluate(async () => {
    const { camera } = await import('/render.js')
    const v = camera.position.clone().set(3.3, 1.46, 2).project(camera)
    return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2]
  })
  assert.ok(point[0] > 0 && point[0] < viewport.width)
  await page.mouse.click(...point)
  await check('exchange', 3.818, 'offer')
  assert.match(await page.locator('#speaker').textContent(), /Little Lu/)
  assert.match(await page.locator('#words .translation').textContent(), /exchange/)
  assert.match(await page.locator('#words .mandarin').textContent(), /燕子/)
  await hear(page, 9, 'dream')
  await key('Escape')
  assert.equal((await step(0.37)).market, 'lane')
  await key('g')
  await step(0.2)
  if (!portrait) {
    await key('g')
    const backAtTea = await shot('fox-footprints', 77.6)
    assert.equal(backAtTea.following, true)
    assert.match(await page.locator('#verse').textContent(), /footprints/)
    await step(21)
    assert.match(await page.locator('#verse').textContent(), /who will bury me/)
  }
}

export async function marketGate(page, shot) {
  await page.keyboard.press('g')
  const before = await shot('fox-gate', 60)
  assert.equal(before.following, true)
  assert.equal(await page.locator('#gate:not([hidden])').count(), 1)
  await page.keyboard.press('n')
  await page.evaluate(() => window.sim(0.97))
  await page.keyboard.press('e')
  const away = await page.evaluate(() => window.sim(3.98))
  assert.equal(away.market, 'offer')
  await hear(page, 1)
  // Reply immediately, then mute before the merchant finishes. The reply
  // must replace the question and must not resume after unmuting.
  await page.keyboard.press('1')
  await hear(page, 2)
  await page.keyboard.press('m')
  await page.waitForFunction(() => window.lines.every((line) => line.ended), null, {
    polling: 50,
    timeout: 1000,
  })
  await page.keyboard.press('m')
  await page.evaluate(() => window.sim(0.2))
  assert.equal(await page.evaluate(() => window.lines.length), 2)
  const words = await page.locator('#words').textContent()
  const replay = page.getByRole('button', { name: 'Replay in Mandarin' })
  await replay.dispatchEvent('click')
  await hear(page, 3)
  await page.waitForFunction(
    () => {
      window.simulateStep()
      return document.querySelectorAll('#words .current').length === 2
    },
    null,
    { polling: 25, timeout: 2500 },
  )
  await replay.dispatchEvent('click')
  await hear(page, 4)
  assert.equal(await page.locator('#words').textContent(), words)
  await page.waitForFunction(() => window.lines.at(-1).ended, null, {
    polling: 50,
    timeout: 5000,
  })
  await page.evaluate(() => window.sim(0.1))
  assert.equal(await page.locator('#words :is(.sung, .current)').count(), 0)
  assert.equal(await page.locator('#words').textContent(), words)
  for (const k of ['x', 'z', 'index', 'pause', 'following']) assert.equal(away[k], before[k])
  await page.keyboard.press('g')
  const back = await shot('fox-bamboo-return', 0.033)
  assert.equal(await page.locator('.bilingual, .replay-line').count(), 0)
  assert.equal(back.market, undefined)
  assert.equal(back.following, true)
  assert.equal(back.index, before.index)
  assert.match(await page.locator('#action').textContent(), /Play the chimes/)
}
