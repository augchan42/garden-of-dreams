import assert from 'node:assert/strict'

export async function palaceWalk(page, shot, portrait = false) {
  const step = (seconds) => page.evaluate((t) => window.sim(t), seconds)
  const click = (id) => page.locator('#' + id).dispatchEvent('click')
  const key = (code) => page.keyboard.press(code)
  async function check(name, t, mode) {
    const state = await shot((portrait ? 'palace-mobile-' : 'palace-') + name, t)
    assert.equal(state.palace, mode, name)
    return state
  }
  await page.setViewportSize(portrait ? { width: 390, height: 844 } : { width: 1440, height: 810 })
  await page.waitForTimeout(160)
  await check('opening', 0.72, undefined)
  await click('dive')
  await check('reflection', 1.72, 'dive')
  await check('pool', 0.83, 'dive')
  await check('dive', 1.83, 'dive')
  await check('court', 3.47, 'lane')
  await key('e')
  await check('shell', 2.76, 'jelly')
  await check('pearl', 2.91, 'jelly')
  await key('e')
  await check('cake', 4.94, 'carp')
  await check('carp', 2.53, 'carp')
  await key('e')
  await check('band', 4.6, 'compose')
  assert.equal(await page.evaluate(() => window.lines.length), 2, 'Pearl and carp speak once each')
  await key('1')
  await key('3')
  await key('Backspace')
  await key('2')
  await check('beats', 0.147, 'compose')
  await key('3')
  await key('1')
  await check('ready', 0.099, 'compose')
  assert.deepEqual(await page.locator('#beats li').allTextContents(), [
    'Bell',
    'Drum',
    'Rest',
    'Bell',
  ])
  await page.evaluate(() => (window.attacks = []))
  await key('e')
  await check('play', 1.516, 'play')
  await page.waitForFunction(() => window.attacks.some((a) => a.delay > 20), null, {
    polling: 100,
    timeout: 5000,
  })
  await check('music', 4.208, 'play')
  await key('b')
  assert.equal(await page.locator('#palace-notes .read').count(), 4)
  const time = (await step(0.161)).clock
  assert.equal((await step(1.88)).clock, time)
  await page.locator('#palace-notes button.stamp').last().dispatchEvent('click')
  assert.ok(await page.locator('#stop-music').isVisible())
  await key('b')
  assert.equal(await page.locator('[data-playing]').count(), 0)
  await check('turn', 9.833, 'play')
  await check('coil', 3.26, 'play')
  await check('king', 5.715, 'audience')
  assert.match(await page.locator('#verse .mandarin').textContent(), /給月亮/)
  assert.match(await page.locator('#verse .translation').textContent(), /seat for the moon/)
  await step(0.1)
  await click('action')
  await check('follow', 5.5, 'ride')
  await check('high', 4.37, 'ride')
  await check('over', 5.532, 'ride')
  await check('table', 7.304, 'table')
  assert.match(await page.locator('#verse .mandarin').textContent(), /從橋上/)
  await step(0.1)
  assert.deepEqual(
    await page.evaluate(() => window.lines.map((l) => l.kind)),
    ['brass', 'brass', 'clip', 'clip'],
    'Pearl and the carp keep their brass voices. The king speaks twice.',
  )
  await key('e')
  await check('guest', 2.593, 'gift')
  assert.equal(await page.locator('.bilingual, .replay-line').count(), 0)
  await check('rabbit', 3.84, 'gift')
  assert.equal(await page.evaluate(() => window.lines.length), 4, 'The rabbit caption is narration')
  await key('b')
  await check('book', 0.044, undefined)
  assert.equal(await page.locator('#palace-notes .read').count(), 6)
  await key('m')
  await page.evaluate(() => (window.attacks = []))
  await page
    .getByRole('button', { name: 'Play music for A call to four seas' })
    .dispatchEvent('click')
  await page.waitForFunction(() => window.attacks.some((a) => a.delay > 20), null, {
    polling: 100,
    timeout: 5000,
  })
  assert.equal(await page.locator('#sound.on').count(), 1)
  await key('b')
  await key('e')
  const home = await check('back', 1.42, undefined)
  assert.equal(home.z, 16.98)
  assert.equal(await page.locator('body.playing').count(), 0)
  assert.equal(await page.locator('#dive:visible').count(), 1)
}

export async function palaceGate(page, shot) {
  const step = (t) => page.evaluate((t) => window.sim(t), t)
  const key = (k) => page.keyboard.press(k)
  await page.setViewportSize({ width: 768, height: 1024 })
  await key('g')
  await page.evaluate(() => {
    for (let i = 0; i < 6000; i++) {
      const state = window.simulateStep()
      if (state.index === 13 && state.pause >= 1) return
    }
    throw Error('The guided walk missed the bridge')
  })
  const before = await shot('palace-bridge', 0.1)
  assert.equal(before.following, true)
  const door = await page.locator('#reflection').boundingBox()
  const pebble = await page.locator('#action').boundingBox()
  assert.ok(door && pebble && door.y + door.height < pebble.y)
  await key('p')
  await shot('palace-bridge-view', 1.69)
  const away = await step(6.62)
  assert.equal(away.palace, 'lane')
  for (const k of ['x', 'z', 'index', 'pause', 'following']) assert.equal(away[k], before[k])
  await key('g')
  const back = await step(0.033)
  assert.equal(back.palace, undefined)
  assert.equal(back.following, true)
  assert.equal(back.index, before.index)
  assert.match(await page.locator('#action').textContent(), /Toss a pebble/)
  await key('e')
  await step(0.3)
  assert.match(await page.locator('#verse').textContent(), /A shadow/)
  assert.equal(await page.locator('#reflection:visible').count(), 0)
  await step(8.61)
  assert.equal(await page.locator('#reflection:visible').count(), 1)

  // Take the shortcut to the orchestra by walking and pointing at it.
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForTimeout(120)
  await page.locator('#reflection').dispatchEvent('click')
  await step(7.63)
  await page.keyboard.down('w')
  await step(4)
  await page.keyboard.up('w')
  async function pointAt(...xyz) {
    const point = await page.evaluate(async (place) => {
      const { camera } = await import('/render.js')
      const v = camera.position.clone().fromArray(place).project(camera)
      const x = ((v.x + 1) * innerWidth) / 2,
        y = ((1 - v.y) * innerHeight) / 2
      if (document.elementFromPoint(x, y)?.tagName !== 'CANVAS')
        throw Error('Obstructed target at ' + [x, y])
      return [x, y]
    }, xyz)
    await page.mouse.click(...point)
  }
  await pointAt(0, 1.56, -6.77)
  assert.equal((await step(3.31)).palace, 'compose')
  await pointAt(-1.962, 1.045, -6.588)
  await pointAt(1.962, 0.891, -6.588)
  assert.deepEqual((await page.locator('#beats li').allTextContents()).slice(0, 2), [
    'Bell',
    'Drum',
  ])
  await pointAt(-1.962, 1.045, -6.588)
  await key('3')
  await shot('palace-landscape', 0.1)
  await page.locator('#lower-baton').dispatchEvent('click')
  assert.equal((await step(0.1)).palace, 'lane')
  await key('e')
  assert.equal((await step(1.2)).palace, 'compose')
  for (let i = 0; i < 4; i++) await key('3')
  await key('e')
  assert.equal((await step(0.22)).palace, 'play')
  assert.match(await page.locator('#verse').textContent(), /four bubbles/)
  await shot('palace-bubbles', 1.527)
  assert.equal((await step(22.689)).palace, 'audience')
  await key('r')
  assert.equal((await step(0.1)).palace, 'compose')
  assert.equal(await page.locator('#undo:disabled').count(), 1)
  await key('Escape')
  assert.equal((await step(0.1)).palace, 'lane')
  await key('Escape')
  assert.equal((await step(0.1)).following, true)
}
