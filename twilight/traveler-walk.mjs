import assert from 'node:assert/strict'

// Run with the same stepped clock as the four area walkthroughs.
export async function travelerWalk(page, shot) {
  const key = (k) => page.keyboard.press(k)
  const step = (dt) => page.evaluate((seconds) => window.sim(seconds), dt)
  const choose = (name) => page.locator('[data-traveler="' + name + '"]').dispatchEvent('click')
  const state = () =>
    page.evaluate(async () => {
      const { camera, lens, scene } = await import('/render.js')
      const walkers = scene.children.filter((o) => o.name.startsWith('traveler-') && o.visible)
      const current = walkers[0]
      return {
        visible: walkers.map((o) => o.name),
        third: lens !== camera,
        eye: [camera.position.x, camera.position.z],
        feet: current && [current.position.x, current.position.z],
        facing: current?.rotation.y,
        selected: document.querySelector('#wardrobe [aria-pressed=true]').dataset.traveler,
      }
    })
  async function check(name) {
    const result = await state()
    assert.deepEqual(result.visible, name === 'first' ? [] : ['traveler-' + name])
    assert.equal(result.selected, name)
    assert.equal(result.third, name !== 'first')
    if (result.third) assert.deepEqual(result.feet, result.eye)
    return result
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await key('g')
  await step(1.9)
  await key('g')
  const start = await check('scholar')
  await key('b')
  await shot('travelers', 0.15)
  await page.evaluate(() =>
    Promise.all([...document.querySelectorAll('#wardrobe img')].map((i) => i.decode())),
  )
  await choose('poet')
  await shot('traveler-poet', 0.3)
  assert.deepEqual((await check('poet')).eye, start.eye)
  await key('v')
  await shot('traveler-wanderer', 0.3)
  const stopped = await check('wanderer')
  await page.keyboard.down('ArrowRight')
  await step(1.6)
  await page.keyboard.up('ArrowRight')
  const turned = await check('wanderer')
  assert.equal(turned.facing, stopped.facing)
  assert.deepEqual(turned.eye, start.eye)
  await key('v')
  await step(0.1)
  assert.deepEqual((await check('first')).eye, start.eye)
  await key('v')
  await step(0.1)
  await check('scholar')
  await key('g')
  await step(58)
  assert.equal(await page.locator('#gate:not([hidden])').count(), 1)
  await key('n')
  assert.equal((await step(1.5)).market, 'lane')
  assert.equal((await state()).third, true)
  await key('b')
  assert.ok(await page.locator('#market-title + h2 + #wardrobe').count())
  await choose('poet')
  await shot('traveler-market', 0.25)
  assert.equal((await state()).third, true)
  await key('e')
  assert.equal((await step(3.8)).market, 'offer')
  assert.equal((await state()).third, false)
  await key('g')
  await step(0.2)
  await check('poet')
  await key('b')
  assert.equal(await page.locator('#notes-title + #wardrobe').count(), 1)
  await key('b')
}
