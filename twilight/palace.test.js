import test from 'node:test'
import assert from 'node:assert/strict'
import { writeBeat } from './palace/invitation.js'
import {
  beatLength,
  finaleLength,
  courtScore,
  courtDuration,
  palaceCalls,
  palette,
  fourSeas,
} from './palace/score.js'
import { transport } from './score.js'

test('the fourth beat closes the bar until the player undoes a beat', () => {
  const notes = []
  for (const i of [-1, 3, undefined, 0.5]) assert.equal(writeBeat(notes, i), false)
  for (const i of [2, 1, 0, 2]) assert.ok(writeBeat(notes, i))
  assert.equal(writeBeat(notes, 1), false)
  notes.pop()
  assert.ok(writeBeat(notes, 0))
  assert.deepEqual(notes, [2, 1, 0, 0])
  assert.throws(() => fourSeas(notes.slice(1)))
  assert.throws(() => fourSeas([0, 1, 0, 3]))
})

function checkPhrase(phrase, duration) {
  assert.ok(phrase.length)
  for (const [voice, pan, notes] of phrase) {
    assert.ok(pan >= -1 && pan <= 1, voice)
    assert.ok(notes.length, voice)
    for (const [at, pitch, len] of notes) {
      assert.ok(at >= 0 && at + len <= duration && len > 0, voice + ' at ' + at)
      assert.ok(pitch > 32 && pitch < 87, pitch)
    }
  }
}
test('all 81 rhythms cue the matching bell and drum and leave rests silent', () => {
  const songs = new Set()
  for (let n = 0; n < 81; n++) {
    const pattern = [0, 1, 2, 3].map((i) => Math.floor(n / 3 ** i) % 3)
    const { phrase, strokes } = fourSeas(pattern)
    songs.add(JSON.stringify(phrase))
    const played = []
    for (const [voice, , notes] of phrase) {
      const kind = palette.findIndex((note) => note.voice === voice)
      if (kind < 0) continue
      for (const [at] of notes) played.push({ kind, at })
    }
    assert.deepEqual(
      played.sort((a, b) => a.at - b.at),
      strokes,
    )
    for (let i = 0; i < 28; i++) {
      const strike = strokes.find((a) => a.at === i * beatLength)
      assert.equal(strike?.kind ?? 2, pattern[i % 4])
    }
    checkPhrase(phrase, finaleLength)
  }
  assert.equal(songs.size, 81)
  const rests = fourSeas([2, 2, 2, 2])
  assert.equal(rests.strokes.length, 0)
  assert.deepEqual(rests.bubbles.slice(0, 4), [0, 0.75, 1.5, 2.25])
  assert.deepEqual(fourSeas([0, 1, 0, 1]).bubbles, [])
})
test('the underwater score loops every 96 seconds and the concert finishes on time', () => {
  assert.equal(courtDuration, 96)
  assert.equal(finaleLength, 24)
  for (const [i, n] of courtScore.entries()) {
    assert.ok(n.at >= (courtScore[i - 1]?.at ?? 0) && n.at < courtDuration)
    assert.ok(n.length > 0 && n.pitch > 0 && n.gain > 0 && Math.abs(n.pan) <= 1)
  }
  for (const phrase of Object.values(palaceCalls)) checkPhrase(phrase, 22)
  const played = []
  const pump = transport(0, (note, t) => played.push([note, t]), courtScore, courtDuration)
  for (let t = 0; t < 192; t += 0.125) pump(t, Math.min(192 - t, 0.65))
  assert.equal(played.length, 2 * courtScore.length)
  for (const [i, [n, t]] of played.entries()) {
    assert.equal(n, courtScore[i % courtScore.length])
    assert.equal(t, n.at + (i < courtScore.length ? 0 : courtDuration))
  }
})
