import assert from 'node:assert/strict'

// Keep one session across all four destinations. The book and traveler should
// survive Home even when a voice, instrument or return trip is still active.
export async function homeWalk(page, shot) {
  const key = (k) => page.keyboard.press(k)
  const click = (s) => page.locator(s).dispatchEvent('click')
  const step = (seconds) => page.evaluate((t) => window.sim(t), seconds)
  const home = page.locator('#home')
  const stop = page.getByRole('button', { name: 'Stop music', exact: true })
  const wings = '#entries button.stamp'
  const checkMenu = async (keyboard = false) => {
    assert.ok(await home.isVisible())
    if (keyboard) await key('h')
    else await click('#home')
    const s = await step(0.1)
    assert.deepEqual([s.x, s.z, s.index, s.pause, s.following], [0, 16.98, 0, 0, false])
    assert.equal(await page.locator('#routes button:visible').count(), 4)
    assert.equal(await home.isVisible(), false)
    assert.equal(
      await page
        .locator('body.playing, .replay-line, #signal:visible, #action:visible, #dialogue:visible')
        .count(),
      0,
    )
    assert.equal(
      await page.locator('#wardrobe [aria-pressed=true]').getAttribute('data-traveler'),
      'poet',
    )
    const view = await page.evaluate(async () => {
      const { camera, lens, uniforms } = await import('/render.js')
      return [
        camera === lens,
        camera.position.x,
        camera.position.z,
        uniforms.blink.value,
        uniforms.sea.value < 0,
      ]
    })
    assert.deepEqual(view, [true, 0, 16.98, 0, true])
  }
  await page.setViewportSize({ width: 320, height: 568 })
  assert.equal(await home.isVisible(), false)
  await key('v')
  await shot('home-path', 4.9)
  const button = await home.boundingBox()
  assert.ok(button.width >= 44 && button.height >= 44)
  assert.ok(button.x + button.width < (await page.locator('#tour').boundingBox()).x)
  await key('e')
  await step(0.15)
  assert.equal(await page.locator('#verse.bilingual').count(), 1)
  await checkMenu()
  await key('b')
  assert.equal(await page.locator('#entries .read').count(), 1)
  await page.waitForFunction(() => window.attacks.length > 0, null, { polling: 50 })
  await click(wings)
  await shot('home-chapter', 0.1)
  const footer = await stop.boundingBox()
  const seal = await page.locator(wings).boundingBox()
  assert.ok(footer.height >= 44 && seal.y + seal.height < footer.y)
  await click(wings)
  assert.equal(await stop.isVisible(), false)
  assert.equal(await page.locator('#sound.on').count(), 1)
  await click(wings)
  assert.ok(await stop.isVisible())
  // The audio clock must end the piece while the book has paused the game.
  await stop.waitFor({ state: 'hidden', timeout: 6000 })
  assert.equal(await page.locator('[data-playing]').count(), 0)
  await key('b')

  await key('g')
  await step(60)
  await key('e')
  await step(1)
  assert.equal(await page.locator('body.chiming').count(), 1)
  await checkMenu(true)
  await click('#sail')
  await step(26)
  await key('e')
  await step(5)
  assert.match(await page.locator('#action').textContent(), /Wake under the tree/)
  await key('g')
  assert.equal(await page.locator('#tour').isVisible(), false)
  await checkMenu()

  await click('#night')
  await step(1.5)
  await key('e')
  assert.equal((await step(3.6)).market, 'offer')
  await key('1')
  await checkMenu()
  await key('b')
  assert.equal(await page.locator('#island-notes .read').count(), 3)
  assert.match(await page.locator('#market-notes .read h3').textContent(), /crescent/)
  await click(wings)
  await click('#market-notes button.stamp')
  assert.equal(await page.locator('[data-playing]').count(), 1)
  assert.match(await page.locator('#piece').textContent(), /crescent/)
  await click('#stop-music')
  assert.equal(await stop.isVisible(), false)
  await click(wings)
  await key('b')
  assert.equal(await page.locator('[data-playing]').count(), 0)

  await click('#dive')
  await step(7.9)
  for (const seconds of [5.7, 7.5, 4.6]) {
    await key('e')
    await step(seconds)
  }
  assert.ok(await page.locator('#signal').isVisible())
  await key('m')
  await checkMenu(true)
  assert.equal(await page.locator('#sound.on').count(), 0)
  await key('b')
  assert.equal(await page.locator('#palace-notes .read').count(), 3)
  await key('b')
  await key('g')
  const back = await step(1)
  assert.ok(back.following && back.z < 16)
}
