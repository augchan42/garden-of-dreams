import test from 'node:test'
import assert from 'node:assert/strict'
import { nextStop, selection, marketNotes, stalls, stage } from './market/trades.js'
import { marketScore, marketDuration, concertLength, nineShadows, tradeTheme } from './market/score.js'
import { transport } from './score.js'

test('a first offer counts as a trade, in any order, and exchanging keeps the other two', () => {
  for (const first of stalls) {
    for (const second of stalls.filter((s) => s !== first)) {
      const choices = { [first.key]: 0, [second.key]: 0 }
      const remaining = nextStop(choices)
      assert.ok(stalls.includes(remaining) && remaining !== first && remaining !== second)
      choices[remaining.key] = 0
      assert.equal(nextStop(choices), stage)
      choices[first.key] = 1
      assert.equal(nextStop(choices), stage)
      assert.deepEqual(
        selection(choices),
        stalls.map((s) => s.offers[s === first ? 1 : 0]),
      )
      assert.equal(marketNotes(choices)[first.key].title, first.offers[1].label)
    }
  }
})

test('all eight arrangements replay the three offers in order and fit the performance', () => {
  const concerts = new Set()
  for (let n = 0; n < 8; n++) {
    const choices = Object.fromEntries(stalls.map(({ key }, i) => [key, (n >> i) & 1]))
    const song = nineShadows(choices)
    concerts.add(JSON.stringify(song))
    for (const [i, { key }] of stalls.entries()) {
      for (const [voice, pan, notes] of tradeTheme(key, choices[key])) {
        const expected = notes.map(([t, ...note]) => [t + i * 5, ...note])
        const match = song.find(
          ([instrument, side, phrase]) =>
            instrument === voice && side === pan && phrase[0][0] === expected[0][0],
        )
        assert.deepEqual(match?.[2], expected)
      }
    }
    for (const [, pan, line] of song) {
      assert.ok(Math.abs(pan) <= 1)
      for (const [time, pitch, length] of line) {
        assert.ok(time >= 0 && time + length <= concertLength && length > 0)
        assert.ok(pitch >= 38 && pitch <= 81)
      }
    }
  }
  assert.equal(concerts.size, 8)
})

test('the market uses its own repeat point on the shared audio clock', () => {
  assert.equal(marketDuration, 90)
  for (const [i, n] of marketScore.entries()) {
    assert.ok(n.at >= (marketScore[i - 1]?.at ?? 0) && n.at < marketDuration)
    assert.ok(n.length > 0 && n.pitch > 0 && n.gain > 0 && Math.abs(n.pan) <= 1)
  }
  const played = []
  const schedule = transport(0, (event, at) => played.push([event, at]), marketScore, marketDuration)
  for (let t = 0; t < 2 * marketDuration; t += 0.125)
    schedule(t, Math.min(0.65, marketDuration * 2 - t))
  assert.equal(played.length, marketScore.length * 2)
  for (const [i, [note, at]] of played.entries()) {
    assert.equal(note, marketScore[i % marketScore.length])
    assert.equal(at, note.at + (i < marketScore.length ? 0 : marketDuration))
  }
})
