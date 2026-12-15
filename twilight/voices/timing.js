import script from './takes.json' with { type: 'json' }

export const takes = script.map((take) => ({
  ...take,
  line: '“' + take.phrases.map(([, en]) => en).join(' ') + '”',
}))

// Match the displayed words too. If a line changes before its recording is
// ready, the player hears the usual brass voice instead of the wrong words.
export function recording(actor, line) {
  return takes.find((entry) => entry.actor === actor && entry.line === line)
}

// Each phrase pairs the Chinese with its translation, then gives one onset
// per syllable and the phrase end, in hundredths of a second from clip start.
// Give each English word a share of that phrase, even with different word order.
export function captionTrack(take) {
  const syllables = []
  const words = []
  for (const [zh, en, ...ticks] of take.phrases) {
    const letters = zh.match(/\p{Script=Han}\P{Script=Han}*/gu)
    const parts = en.split(' ')
    const width = parts.reduce((sum, word) => sum + word.length, 0)
    let start = syllables.length
    for (const text of parts) {
      const end = start + (text.length / width) * letters.length
      words.push({ text, start, end })
      start = end
    }
    for (const [i, text] of letters.entries()) {
      const start = syllables.length
      const at = ticks[i]
      // A comma can leave a long gap before the next onset. Hold both
      // highlights still in that silence.
      const until = Math.min(ticks[i + 1], at + 43)
      syllables.push({ text, start, end: start + 1, at, until, newPhrase: i === 0 })
    }
  }
  words[0].text = '“' + words[0].text
  words.at(-1).text += '”'
  function progress(seconds) {
    const now = seconds * 100
    for (const { start, at, until } of syllables) {
      if (now <= at) return start
      if (now < until) return start + (now - at) / (until - at)
    }
    return syllables.length
  }
  return { syllables, words, progress }
}

// Compute one jaw position every 20 ms. The short window spans the lip
// movement before a syllable and closes in the speaker's actual pauses.
export function jawTrack(samples, rate, offset, duration) {
  const step = rate / 50
  const first = Math.round(offset * rate)
  const last = first + Math.round(duration * rate)
  const track = new Float32Array(Math.ceil(duration * 50) + 1)
  for (let i = 1; i < track.length - 1; i++) {
    const at = first + (i + 0.6) * step
    const a = Math.max(first, Math.round(at - step))
    const b = Math.min(last, Math.round(at + step))
    let energy = 0
    for (let j = a; j < b; j++) energy += samples[j] ** 2
    const level = Math.sqrt(energy / (b - a))
    track[i] = Math.sqrt(Math.min(1, Math.max(0, (level - 0.013) * 5.1)))
  }
  return (time) => {
    if (time <= 0 || time >= duration) return 0
    const frame = time * 50
    const i = Math.floor(frame)
    return track[i] + (frame - i) * (track[i + 1] - track[i])
  }
}
