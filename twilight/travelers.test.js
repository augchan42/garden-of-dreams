import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { gait, walkingView } from './travelers/view.js'
import { ground, bridgeIncline, deck } from './route.js'

const eye = (x = 0, z = 0, yaw = 0, pitch = 0, aspect = 1) => ({
  position: { x, y: deck + 1.61, z },
  rotation: { x: pitch, y: yaw },
  aspect,
  fov: aspect < 1 ? 74 : 58,
})

test('the walk camera frames the traveler without moving the eye that triggers encounters', () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1366, 768],
  ]) {
    for (const pitch of [-1.23, -0.046, 0.04, 1.27])
      for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const player = eye(-2, -6, yaw, pitch, width / height)
        const expected = structuredClone(player)
        const floor = ground(-2, -6)
        const view = walkingView(player, floor, false, height)
        assert.deepEqual(player, expected)
        const lens = new PerspectiveCamera(player.fov, player.aspect, 0.045, 320)
        lens.position.set(view.x, view.y, view.z)
        lens.rotation.set(view.pitch, view.yaw, 0, 'YXZ')
        lens.updateMatrixWorld()
        const feet = new Vector3(-2, floor, -6).project(lens)
        const bun = new Vector3(-2, floor + 1.68, -6).project(lens)
        assert.ok(Math.abs(bun.x) < 0.16 && Math.abs(feet.x) < 0.16)
        assert.ok(bun.y < 0.6 && feet.y > (height < 510 ? -0.45 : -0.62))
        assert.ok(bun.y - feet.y > 0.39 && feet.z < 1)
      }
  }
})

test('the market keeps the lens inside the street and uses eye view in a tight corner', () => {
  const lane = walkingView(eye(0, 11.98), 0, true, 768)
  assert.ok(lane.z > 11.98 && lane.z <= 16.4)
  const edge = walkingView(eye(-1.8, 7, Math.PI / 2), 0, true, 768)
  assert.ok(edge.x <= 1.96)
  assert.equal(walkingView(eye(1.8, 7, Math.PI / 2), 0, true, 768), null)
})

test('looking around at rest reveals the face, while walking turns the body', () => {
  const idle = gait(null, eye(), false, 0)
  const orbit = gait(idle, eye(0, 0, Math.PI), false, 0.5)
  assert.equal(orbit.facing, 0)
  assert.equal(orbit.amount, 0)
  const guide = gait(idle, eye(0, 0, Math.PI / 2), true, 0.5)
  assert.ok(guide.facing > 1)
  const moving = gait(orbit, eye(1, 0, Math.PI), false, 0.5)
  assert.ok(Math.abs(moving.facing + Math.PI / 2) < 0.01)
  assert.ok(moving.amount > 0.99)
  assert.ok(gait(moving, eye(1), false, 0.5).amount < 0.01)
})

test('the slope under the shoes and shadow matches the curved bridge deck', () => {
  for (const x of [-4.5, -2, 1.5, 5, 7.5]) {
    const slope = (ground(x + 0.01, -6) - ground(x - 0.01, -6)) / 0.02
    assert.ok(Math.abs(Math.tan(bridgeIncline(x, -6)) - slope) < 0.00001)
  }
  assert.equal(bridgeIncline(0, 13), 0)
  assert.equal(bridgeIncline(12, -6), 0)
})
