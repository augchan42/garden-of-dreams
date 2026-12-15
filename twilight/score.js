// A crane over the pond. 4/4 at 80 bpm. The first 32 bars follow the
// ordinary walk, then a quieter variation leads back to the opening.
const beat = 0.75
const chords = {
  D: [38, 45, 54, 64],
  A: [45, 52, 59, 61],
  Bm: [47, 54, 62, 69],
  G: [43, 50, 59, 66],
  Em: [40, 47, 55, 62],
  'F#m': [42, 49, 57, 64],
  Df: [42, 50, 57, 62],
  Asus: [45, 52, 57, 62],
}
// Each row covers two bars. Melody entries give the beat, MIDI pitch,
// length in beats, and an optional approach from below in semitones.
// prettier-ignore
const phrases = [
  ['D', 'G', 'zither', [[0, 66, 2], [1.48, 69, 1], [2, 71, 1.6, 2], [3.5, 69, .55], [4, 66, 2], [5.4, 64, .65], [6, 62, 2]]],
  ['Bm', 'Asus', 'flute', [[.35, 62, 1.2], [1.55, 64, .46], [2, 66, 1.82, 1], [4, 64, 2.3], [6.5, 59, .45], [7, 57, .7]]],
  ['D', 'G', 'zither', [[0, 66, 1.54], [1.5, 69, .55], [2, 71, 1.4], [3.27, 73, .25], [3.52, 74, 2.1], [5.65, 71, .4], [6, 69, 1.6, 2]]],
  ['Em', 'A', 'flute', [[0, 71, .9], [1, 69, .55], [1.52, 66, 1.46], [3.04, 62, .87], [4, 64, 2.9, 2]]],

  ['Bm', 'F#m', 'zither', [[0, 59, 1.55], [1.5, 62, .5], [2.03, 66, 1.78], [4.5, 64, .5], [5.02, 62, .5], [5.51, 61, 1.9, 2]]],
  ['G', 'D', 'flute', [[0, 59, 1.42], [1.46, 62, .52], [2, 64, 1.5], [3.5, 69, .5], [4, 66, 2.65, 1]]],
  ['Em', 'Bm', 'zither', [[.55, 64, 1], [1.53, 66, .54], [2, 69, .72], [2.78, 71, .29], [3, 76, 1.3], [4.5, 74, 1.53], [6, 71, 1.78]]],
  ['G', 'Asus', 'flute', [[0, 74, 1.3, 2], [1.5, 71, .5], [2, 69, 1.7], [4, 64, 2.6]]],

  ['D', 'Df', 'zither', [[.08, 62, 2.1], [2.5, 57, 1.2], [4, 66, 2.4, 2], [6.5, 64, .55], [7, 62, .75]]],
  ['G', 'A', 'flute', [[0, 59, .91], [1, 62, .48], [1.5, 66, 1.6], [3.6, 64, 1.46], [5.1, 69, 1.95, 2]]],
  ['Bm', 'G', 'zither', [[0, 71, .98], [1, 74, 1.38], [2.51, 76, .49], [3.03, 78, 1.82, 2], [5, 76, .5], [5.52, 74, 1.36], [7, 71, .85]]],
  ['Em', 'Asus', 'flute', [[.1, 69, 1.43], [1.59, 66, .41], [2, 64, 1.24], [3.46, 62, .6], [4.04, 69, 2.65, 2]]],

  ['D', 'G', 'flute', [[0, 66, 1.42], [1.49, 69, .48], [2, 71, 1.5, 2], [3.5, 69, .48], [4, 74, 2.17], [6.5, 71, 1.3]]],
  ['Bm', 'F#m', 'zither', [[0, 78, 1.8], [1.75, 76, .31], [2, 74, .97], [3, 71, .98], [4, 69, 1.5], [5.53, 66, 1.92, 2]]],
  ['G', 'Asus', 'flute', [[0, 71, 1.4], [1.5, 69, .55], [2, 66, 1.1], [3.08, 62, .88], [4, 64, 2.5, 2], [6.55, 66, .43], [7, 64, .79]]],
  ['D', 'D', 'zither', [[0, 62, 3], [1.52, 69, 2.3], [3, 74, 2.4], [5.5, 66, 2]]],

  ['Bm', 'G', 'zither', [[.5, 54, 2.4], [2.5, 59, 1.4], [4, 62, 2.35, 1], [6.5, 59, 1.3]]],
  ['D', 'A', 'zither', [[0, 57, 1.54], [1.55, 62, 1], [2.52, 64, 1.37], [4.35, 61, 2.26], [6.73, 57, 1]]],
  ['Em', 'Bm', 'flute', [[.4, 64, 1.8, 2], [2.45, 66, .58], [3, 69, .94], [4.02, 71, 2.5]]],
  ['G', 'Asus', 'zither', [[0, 74, 1.5], [1.55, 71, .45], [2, 69, 2], [4.6, 64, 2.3, 2]]],

  ['G', 'D', 'flute', [[0, 62, 1.4], [1.46, 64, .51], [2, 66, 1.7], [4.02, 69, 1.47, 2], [5.5, 66, .5], [6, 64, 1.73]]],
  ['Em', 'Bm', 'zither', [[0, 59, 1.35], [1.52, 64, 1.5], [3, 69, 1.2], [4.51, 66, .53], [5, 62, 2.6]]],
  ['G', 'A', 'flute', [[.1, 71, 1.35, 2], [1.49, 69, .52], [2, 66, 1.72], [4.11, 64, 1.91], [6.15, 61, 1.25]]],
  ['D', 'Asus', 'zither', [[0, 62, 2.65], [2.38, 57, 2.25], [5.5, 52, 1.25], [6.53, 57, .96], [7.45, 64, .54]]],
]

export const duration = phrases.length * 8 * beat
export const score = []
function add(voice, start, pitch, length, gain, pan, scoop = 0) {
  score.push({ voice, at: start * beat, pitch, length: length * beat, gain, pan, scoop })
}
phrases.forEach(([first, second, solo, line], i) => {
  const start = i * 8
  const quiet = i >= 16 && i < 20
  const lift = i >= 10 && i <= 14
  for (const [offset, pitch, length, scoop] of line) {
    const accent = length < 0.5 ? 0.64 : length < 1 ? 0.82 : 1
    const level = solo === 'flute' ? 0.53 : 0.81
    add(
      solo,
      start + offset,
      pitch,
      length,
      level * accent * (quiet ? 0.8 : 1),
      solo === 'flute' ? 0.19 : -0.2,
      scoop,
    )
  }
  for (const [bar, chord] of [first, second].entries()) {
    const t = start + bar * 4
    const [root, fifth, third, high] = chords[chord]
    add('harp', t, root, 4, 0.55, 0.06)
    if (i !== 15 && i !== 19) {
      add('harp', t + (bar ? 1.48 : 0.55), fifth, 2.8, 0.33, -0.26)
      add('harp', t + (bar ? 2.04 : 1.06), third, 2.5, 0.33, 0.27)
    }
    if (i && !quiet) {
      add('cello', t + 0.04, root, 4.25, lift ? 0.24 : 0.19, 0.31)
      if (i > 1 && i !== 8 && i !== 23) add('violin', t + 0.16, high, 4.14, lift ? 0.18 : 0.105, -0.36)
    }
    if (lift || (solo === 'flute' && !bar)) add('zither', t + 2.55, fifth + 12, 1.8, 0.29, -0.44)
    if (lift || (solo === 'flute' && bar)) add('zither', t + 3.08, third + 12, 1.4, 0.24, 0.4)
  }
})
score.sort((a, b) => a.at - b.at)

// Schedule from the audio clock. Late callbacks skip missed attacks instead
// of playing them all at once when a busy frame finally completes.
export function transport(start, play) {
  let index = 0
  return (now, ahead = 0.65) => {
    if (now > start + duration) {
      start += Math.floor((now - start) / duration) * duration
      index = 0
    }
    while (start + score[index].at < now + ahead) {
      const note = score[index++]
      const at = start + note.at
      if (at >= now) play(note, at)
      if (index === score.length) {
        index = 0
        start += duration
      }
    }
  }
}
