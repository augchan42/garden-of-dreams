import test from 'node:test'
import assert from 'node:assert/strict'
import { architecture } from './architecture.js'
import { ground, step, deck } from './route.js'
import { itinerary, turn } from './tour.js'

architecture()
test('the complete guided walk is accessible on foot', () => {
  let [x, z] = itinerary.at(-1)
  for (const [a, b] of itinerary) {
    let last = ground(x, z)
    for (let i = 0; i <= 200; i++) {
      const u = x + ((a - x) * i) / 200,
        v = z + ((b - z) * i) / 200
      const h = ground(u, v)
      assert.ok(h !== null, 'Blocked at ' + [u, v])
      assert.ok(Math.abs(last - h) < 0.05)
      last = h
    }
    x = a
    z = b
  }
})
test('bridge height follows the deck and open water blocks motion', () => {
  assert.equal(ground(1.5, -6), deck + 2.3)
  assert.equal(ground(0, 0), null)
  let x = 0,
    z = 11
  for (let i = 0; i < 40; i++) [x, z] = step(x, z, 0.09, 0)
  assert.ok(x < 1 && x > 0.8)
})
test('camera turns through the shorter arc', () => {
  assert.ok(Math.abs(turn(3, -3, 0.5) - Math.PI) < 0.001)
})
