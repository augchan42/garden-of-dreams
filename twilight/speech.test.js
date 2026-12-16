import test from 'node:test'
import assert from 'node:assert/strict'
import { inflection, mouth } from './speech.js'
import { stalls } from './market/trades.js'

test('wordless voices match the speaker, clause breaks and punctuation', () => {
  const speakers = [
    'moon',
    'dream',
    'memory',
    'shadows',
    'skyTea',
    'jelly',
    'carp',
    'king',
    'wings',
    'zhou',
  ]
  const line = '“Come in. Would you like tea?”'
  const voices = speakers.map((s) => inflection(s, line))
  assert.equal(new Set(voices.map((v) => v[0].tone)).size, speakers.length)
  for (const notes of voices) {
    assert.ok(notes[0].lift < 1)
    assert.ok(notes[1].at - notes[0].length > 0.1)
    assert.ok(notes.at(-1).lift > 1)
    assert.ok(notes.at(-1).at + notes.at(-1).length < 3)
  }
  assert.ok(voices[1][0].tone > voices[2][0].tone)
  assert.ok(voices[5][0].tone > voices[7][0].tone)
  assert.deepEqual(inflection('bath', line), [])
  assert.deepEqual(inflection('moon', '“”'), [])
  assert.deepEqual(inflection('moon', line), voices[0])
  assert.notDeepEqual(inflection('moon', '“No, thank you.”'), voices[0])
  const long = inflection('king', 'More tea. '.repeat(100))
  assert.ok(long.at(-1).at + long.at(-1).length < 3)
})
test('mouths follow the same pulses and close in all pauses', () => {
  for (const stall of stalls) {
    for (const line of [stall.ask, ...stall.offers.map((o) => o.reply)]) {
      const pulses = inflection(stall.key, line)
      assert.ok(pulses.length > 1)
      assert.equal(mouth(pulses, -1), 0)
      for (const { at, length, strength } of pulses) {
        assert.ok(Math.abs(mouth(pulses, at + 0.393 * length) - strength) < 0.00001)
        assert.equal(mouth(pulses, at + length + 0.001), 0)
      }
      assert.equal(mouth(pulses, 3), 0)
    }
  }
})
