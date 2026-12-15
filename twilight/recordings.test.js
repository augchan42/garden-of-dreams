import test from 'node:test'
import assert from 'node:assert/strict'
import { offerQuestion, stalls } from './market/trades.js'
import { greeting, question } from './palace/invitation.js'
import { behindScreen, wakingQuestion } from './voices/lines.js'
import { captionTrack, recording, jawTrack, takes } from './voices/timing.js'

test('Mandarin recordings cover all three stalls, both palace lines, the screen and waking', () => {
  const actors = []
  for (const stall of stalls) {
    const words = [
      stall.ask,
      ...stall.offers.map((o) => o.reply),
      ...stall.offers.map((_, i) => offerQuestion(stall, i)),
    ]
    for (const text of words) {
      const take = recording(stall.key, text)
      assert.ok(take, text)
      actors.push(take)
    }
  }
  actors.push(recording('king', greeting), recording('king', question))
  actors.push(recording('wings', behindScreen), recording('zhou', wakingQuestion))
  assert.deepEqual(new Set(actors), new Set(takes))
  assert.equal(takes.length, 19)
  assert.equal(recording('moon', greeting), undefined)
  assert.equal(recording('king', greeting + '!'), undefined)
  let end = 0
  for (const clip of takes) {
    const [at, duration] = clip.zh
    assert.ok(at - end > 0.19 && at - end < 0.21)
    assert.ok(duration > 1)
    end = at + duration
  }
})

test('both captions match the dialogue and follow nonoverlapping syllables within each clip', () => {
  for (const take of takes) {
    const { syllables, words, progress } = captionTrack(take)
    let end = 0
    for (const [zh, en, ...ticks] of take.phrases) {
      assert.ok(en.trim())
      assert.equal(zh.match(/\p{Script=Han}/gu).length + 1, ticks.length)
      assert.ok(ticks[0] >= end)
      assert.ok(ticks.every((t, i) => !i || t > ticks[i - 1]))
      end = ticks.at(-1)
    }
    assert.ok(end / 100 <= take.zh[1])
    assert.equal(syllables.map((s) => s.text).join(''), take.phrases.map(([z]) => z).join(''))
    assert.equal(words.map((w) => w.text).join(' '), take.line)
    assert.equal(progress(-0.03), 0)
    assert.equal(progress(take.zh[1]), syllables.length)
    assert.ok(Math.abs(words.at(-1).end - syllables.length) < 1e-10)
    for (const [i, { at, until }] of syllables.entries()) {
      assert.ok(Math.abs(progress((at + until) / 200) - (i + 0.5)) < 1e-8)
    }
  }
})

test('the two rows pause together during the silences in Old Shen’s greeting', () => {
  const { progress } = captionTrack(takes.find((take) => take.actor === 'memory'))
  assert.equal(progress(0.8), 2)
  assert.equal(progress(1.15), 2)
  assert.equal(progress(2.95), 9)
  assert.equal(progress(3.25), 9)
  assert.ok(progress(3.4) > 9)
})

test('the second whisper starts after the stereo position changes in the pause', () => {
  const take = recording('wings', behindScreen)
  const { syllables, progress } = captionTrack(take)
  const reply = syllables.findIndex((s) => s.text.startsWith('噓'))
  assert.ok(reply > 0)
  assert.ok(syllables[reply - 1].until < take.replyAt * 100)
  assert.ok(syllables[reply].at > take.replyAt * 100)
  assert.equal(progress(take.replyAt), reply)
})

test('the jaw follows the selected slice at different device sample rates and closes in pauses', () => {
  for (const rate of [32000, 44100, 48000]) {
    const data = new Float32Array(rate * 3).fill(0.3)
    data.fill(0.002, rate, 2 * rate)
    data.fill(0.1, rate * 1.25, rate * 1.45)
    data.fill(0.32, rate * 1.6, rate * 1.78)
    const jaw = jawTrack(data, rate, 1, 1)
    for (const t of [-0.01, 0, 0.11, 0.53, 0.96, 1, 1.1]) assert.equal(jaw(t), 0)
    assert.ok(jaw(0.3) > 0 && jaw(0.3) < jaw(0.7))
    assert.equal(jaw(0.7), 1)
  }
})
