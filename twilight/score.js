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

// One breath through three openings, from the widest to the narrowest.
// The same sequence drives the stones' animation and the music in the book.
export const reeds = [69, 64, 74]
// [seconds, opening, duration]
export const gusts = [
  [0, 1, 1.35],
  [1.49, 0, 0.66],
  [2.24, 2, 1.28],
  [3.66, 0, 0.71],
  [4.45, 1, 0.89],
  [5.49, 0, 0.41],
  [5.97, 2, 0.85],
  [6.93, 0, 1.91],
]

// The hollows supply the opening melody. The bird takes it up again
// after the first downstroke, this time with the flute above the strings.
// prettier-ignore
export function northernTheme(order) {
  const [a,b,c]=order.map(i=>reeds[i])
  return [
    ['harp',-.14,[[0,38,2.72],[.58,45,2.3],[1.13,50,2.1],[3,40,2.51],[3.53,47,2.27],[4.03,52,1.94],
      [5.71,45,2.45],[6.03,52,1.9],[6.32,57,1.83],[6.64,61,1.6],[6.87,64,1.65],
      [8,38,2.5],[8.4,45,2.28],[8.84,54,2.03],[11,43,2.41],[11.38,50,2.1],[11.81,59,1.84],
      [14,47,2.37],[14.38,54,2.21],[14.83,62,1.77],[17,43,2.74],[17.51,50,1.94],[19,38,2.84],[19.58,50,1.99]],.63],
    ['zither',-.36,[[.9,a-12,1.86],[1.94,b-12,1.65],[3.14,c-12,2.05],[4.58,57,1.5],
      [6.86,64,1.35],[7.05,66,.84],[7.23,69,.88],[7.38,71,.84],[7.52,74,1.5],[7.72,78,1.46],[8.06,81,2.5,2],
      [10.7,74,1.51],[11.46,71,1.28],[12.14,69,1.4],[12.94,66,1.75],
      [15.8,69,1.34],[16.19,71,1.03],[16.59,74,1.5],[17.39,78,1.71,2],[19.02,74,2.67]],.68],
    ['cello',.18,[[.12,38,2.83],[2.85,40,2.86],[5.63,45,2.16],[7.68,38,3.21],
      [10.73,43,2.97],[13.65,47,3.04],[16.71,43,2],[18.79,38,3.07]],.30],
    ['violin',-.16,[[4.48,59,1.35],[5.62,61,2.14],[7.55,66,2.19],[9.68,69,1.13],
      [10.65,71,1.81],[12.28,69,1.52],[13.68,66,3.01],[16.62,62,2.3],[18.88,57,2.63]],.23],
    ['flute',.27,[[5.07,62,.58],[5.78,64,1.2,2],[7.32,71,.52],[7.98,74,1.39,2],[9.48,76,.53],
      [10.04,78,1.27,2],[11.43,76,.69],[12.23,74,1.22],[13.79,a,.71],[14.56,b,.67],[15.37,c,1.34],
      [16.94,71,.77,2],[17.83,69,.53],[18.43,66,.54],[19.11,62,2.67]],.57]
  ]
}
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
export function transport(start, play, events = score, period = duration) {
  let index = 0
  return (now, ahead = 0.65) => {
    if (now > start + period) {
      start += Math.floor((now - start) / period) * period
      index = 0
    }
    while (start + events[index].at < now + ahead) {
      const note = events[index++]
      const at = start + note.at
      if (at >= now) play(note, at)
      if (index === events.length) {
        index = 0
        start += period
      }
    }
  }
}
