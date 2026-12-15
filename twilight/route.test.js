import test from 'node:test'
import assert from 'node:assert/strict'
import { architecture } from './architecture.js'
import { inland, landing, rocks, tree } from './island.js'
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
test('the island is separate from the walk and there is a clear path to both stops', () => {
  let [x, z] = landing
  for (const [a, b] of [
    [-20.79, 16.42],
    [-20.75, 16.17],
    [-19.4, 17.68],
  ]) {
    for (let i = 0; i <= 100; i++) {
      const u = x + ((a - x) * i) / 100,
        v = z + ((b - z) * i) / 100
      assert.equal(ground(u, v), null)
      assert.ok(inland(u, v))
    }
    x = a
    z = b
  }
  for (const obstacle of [tree, rocks, [-20.6, 13.02], [-18.6, 13.02], [-17, 10], [-24, 21]]) {
    assert.ok(!inland(...obstacle))
  }
})
test('camera turns through the shorter arc', () => {
  assert.ok(Math.abs(turn(3, -3, 0.5) - Math.PI) < 0.001)
})
