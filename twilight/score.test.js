import test from 'node:test'
import assert from 'node:assert/strict'
import { duration, score, transport, reeds, gusts, northernTheme } from './score.js'

test('the score covers the guided walk and has a quieter second section', () => {
  assert.equal(duration, 144)
  assert.ok(score.every((n, i) => n.at >= (score[i - 1]?.at ?? 0) && n.at < duration))
  assert.ok(score.every((n) => n.pitch > 0 && n.gain > 0 && n.length > 0))
  assert.deepEqual(
    new Set(score.map((n) => n.voice)),
    new Set(['zither', 'harp', 'flute', 'violin', 'cello']),
  )
  assert.ok(score.some((n) => n.voice === 'flute' && n.at > 96))
  assert.ok(!score.some((n) => n.voice === 'violin' && n.at >= 96 && n.at < 120))
})

test('each hollow has a voice and each permutation returns on zither and flute', () => {
  assert.deepEqual(new Set(gusts.map(([, i]) => i)), new Set([0, 1, 2]))
  const melodies = new Set()
  for (const order of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ]) {
    const theme = northernTheme(order)
    const notes = (instrument) => theme.find(([voice]) => voice === instrument)[2]
    const phrase = order.map((i) => reeds[i])
    assert.deepEqual(
      notes('zither')
        .slice(0, 3)
        .map(([, pitch]) => pitch + 12),
      phrase,
    )
    assert.deepEqual(
      notes('flute')
        .filter(([t]) => t >= 13 && t < 16)
        .map(([, pitch]) => pitch),
      phrase,
    )
    melodies.add(phrase.join(','))
    for (const [, pan, line] of theme) {
      assert.ok(Math.abs(pan) <= 1)
      assert.ok(
        line.every(
          ([t, pitch, length]) =>
            t >= 0 && t + length <= 22 && pitch >= 38 && pitch <= 81 && length > 0,
        ),
      )
    }
  }
  assert.equal(melodies.size, 6)
})

test('overlapping lookahead windows schedule each attack once, including at the repeat', () => {
  const heard = []
  const schedule = transport(0.06, (n, at) => heard.push([n, at]))
  for (let t = 0; t < duration * 2; t += 0.125) {
    schedule(t, Math.min(0.65, duration * 2 - t))
  }
  assert.equal(heard.length, score.length * 2)
  for (const [i, [n, at]] of heard.entries()) {
    assert.equal(n, score[i % score.length])
    assert.ok(Math.abs(at - (0.06 + n.at + (i < score.length ? 0 : duration))) < 0.00001)
  }
})

test('late audio callbacks skip missing notes without shifting the beat', () => {
  const heard = []
  const schedule = transport(0, (n, at) => heard.push(at))
  schedule(0)
  heard.length = 0
  const now = duration * 3 + 11.8
  schedule(now)
  assert.ok(heard.length > 0)
  assert.equal(heard[0], duration * 3 + 12)
  assert.ok(heard.every((t) => t >= now && t < now + 0.65))
})
