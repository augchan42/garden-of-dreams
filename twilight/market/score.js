// The fox who sold the moon. Two dotted quarter notes to a bar at 96.
// Short strokes on the zither alternate with longer flute and bowed phrases.
// The first seven notes recall the walk at a different pace.
const pulse = 60 / 96 / 3
const harmony = {
  D: [38, 45, 54, 62],
  A: [45, 52, 59, 64],
  B: [47, 54, 62, 66],
  G: [43, 50, 59, 62],
  E: [40, 47, 55, 64],
  F: [42, 49, 57, 61],
}
// A row is four bars. Entries give an eighth-note offset, pitch, duration
// and optional slide. Extra half-beats make the short ornamental turns.
// prettier-ignore
const lines = [
  ['DGBA','lute',[[0,66,3],[2,69,1],[3,71,2,2],[5,69,1],[6,66,2],[8,64,1],[9,62,3],[12,59,1],[13,62,1],[14,66,2],[16,69,2],[18,64,2,2],[21,57,2]]],
  ['DFGA','flute',[[.5,69,2],[3,71,1.5],[4.5,74,4,2],[9,71,2],[11,69,1],[12,66,2],[14,64,1],[15,62,2],[18,64,4,2]]],
  ['BEGA','lute',[[0,59,2],[2,62,1],[3,66,2],[5,71,1],[6,69,3,2],[9,66,1],[10,64,1],[11,62,1],[12,67,2],[14,69,1],[15,71,2],[17,74,1],[18,76,2],[20,74,1],[21,69,3]]],
  ['GADD','flute',[[0,74,2],[2,76,1],[3,78,3,2],[6,76,2],[8,74,1],[9,71,1],[10,69,2],[12,66,2,2],[15,64,2],[18,62,5]]],

  ['BFGD','bow',[[0,59,4,2],[4,62,2],[6,64,3],[9,66,2,2],[12,67,4],[16,69,2],[18,66,5,2]]],
  ['EBGA','lute',[[0,64,3],[2.5,62,.5],[3,64,2],[5,69,1],[6,71,3,2],[9,69,2],[12,67,2],[14,64,1],[15,62,3],[18,64,2],[20,62,1],[21,57,3]]],
  ['BAGE','bow',[[0,66,3,2],[3,69,2],[5,71,4,1],[9,69,3],[12,67,4,1],[16,66,2],[18,64,5,2]]],
  ['GEAD','flute',[[0,67,2],[2,69,1],[3,71,4,2],[7,69,2],[9,64,2],[12,69,3,2],[15,66,2],[17,64,1],[18,62,5]]],

  ['DGBD','lute',[[0,74,1],[1,71,1],[2,69,2],[4,66,1],[5,64,1],[6,62,2],[9,59,3],[12,54,2],[15,59,3,2],[19,62,3]]],
  ['GEAA','flute',[[1,62,3],[4,64,2],[6,67,4,2],[12,69,5],[18,64,3],[21,66,1],[22,69,2]]],

  ['DBGA','lute',[[0,74,2],[2,76,1],[3,78,2,2],[5,76,1],[6,74,1],[7,71,2],[9,69,1],[10,71,1],[11,74,1],[12,79,2],[14,78,1],[15,76,1],[16,74,2],[18,76,3,2],[22,69,1]]],
  ['DBEF','flute',[[0,74,2],[2,76,1],[3,78,4,2],[7,76,1],[8,74,1],[9,71,2],[12,76,3,2],[15,74,2],[17,71,1],[18,69,5]]],
  ['BAGA','bow',[[0,71,5,2],[6,69,3],[9,66,3,2],[12,67,4],[16,64,2],[18,69,5,2]]],
  ['GBAD','lute',[[0,67,1],[1,69,1],[2,71,2],[4,69,1],[5,67,1],[6,66,2],[8,62,1],[9,59,2],[12,57,1],[13,62,1],[14,64,2],[16,66,1],[17,69,1],[18,74,4,2]]],

  ['DBGA','flute',[[0,66,2],[2,69,1],[3,71,3,2],[6,74,4],[10,71,1],[11,69,1],[12,67,2],[14,66,1],[15,62,2],[18,64,4,2]]],
  ['BEGA','bow',[[0,59,4],[4,62,2],[6,64,3,2],[9,67,3],[12,71,4,2],[16,69,2],[18,64,5]]],
  ['GADB','lute',[[0,71,3],[3,67,2],[5,62,1],[6,64,2],[8,66,1],[9,69,2],[12,74,1],[13,76,1],[14,78,3,2],[17,76,1],[18,74,2],[20,71,1],[21,69,3]]],
  ['GADD','flute',[[0,67,3,1],[3,71,3],[6,69,2],[8,66,1],[9,64,2],[12,62,8,2]]],
]
export const marketDuration = lines.length * 24 * pulse
export const marketScore = []
function add(voice, start, pitch, length, gain, pan, scoop = 0) {
  marketScore.push({ voice, at: start * pulse, pitch, length: length * pulse, gain, pan, scoop })
}
lines.forEach(([changes, voice, line], i) => {
  const start = i * 24
  const quiet = i === 8 || i === 9 || i === 17
  for (const [offset, pitch, length, slide] of line) {
    const accent = length >= 2 ? 1 : 0.78
    const level = { flute: 0.5, lute: 0.81, bow: 0.37 }[voice]
    const pan = { flute: 0.15, lute: -0.22, bow: 0.05 }[voice]
    add(voice, start + offset, pitch, length, level * accent, pan, slide)
    if (voice === 'lute' && length >= 3 && !quiet) {
      for (let j = 1; j < 5; j++)
        add(voice, start + offset + j * 0.42, pitch, 0.51, 0.26 + j * 0.037, pan + 0.09)
    }
  }
  for (const [bar, chord] of [...changes].entries()) {
    const t = start + 6 * bar
    const [root, fifth, third, high] = harmony[chord]
    add('harp', t, root, 7, 0.51, 0.03)
    if (bar !== 3 || !quiet) {
      add('harp', t + 1.06, fifth, 3, 0.3, -0.28)
      add('zither', t + 3.02, third, 3, 0.31, 0.34)
    }
    if (quiet) continue
    add('cello', t + 0.08, root, 6.26, 0.17, 0.2)
    if (voice !== 'bow' && i > 1) add('violin', t + 0.11, high, 6.12, 0.097, -0.28)
    if (voice !== 'lute') {
      add('lute', t + 2, third + 12, 1.3, 0.28, -0.39)
      add('lute', t + 4.98, fifth + 12, 1, 0.32, -0.31)
    }
    add('wood', t, 49, 0.84, 0.068, 0.16)
    add('wood', t + 3.06, 78, 0.63, 0.042, -0.39)
    if (bar === 3 || (i >= 10 && i <= 13)) {
      add('wood', t + 4.57, 75, 0.46, 0.027, 0.28)
      add('wood', t + 5.03, 78, 0.52, 0.035, 0.36)
    }
  }
  // A high call from the balconies and its softer answer across the lane.
  if ([1, 5, 9, 13].includes(i)) {
    for (const [at, pan, gain] of [
      [19.3, -0.72, 0.22],
      [21.65, 0.73, 0.16],
    ]) {
      for (const [j, pitch] of [83, 81, 78].entries())
        add('flute', start + at + j * 0.67, pitch, 0.49, gain - j * 0.03, pan)
    }
  }
})
marketScore.sort((a, b) => a.at - b.at)

// Each seller offers a choice of two motives. The same notes return in the
// concert. Keep the delay local to each four-bar phrase for book replay.
// prettier-ignore
const motives = {
  moon: [
    ['lute',-.23,[[0,66,1.15],[.54,69,.4],[.83,71,.6,2],[1.46,74,1.42],[2.51,71,.74],[3.14,69,1.2],[3.73,66,.98]]],
    ['zither',-.18,[[0,54,1.7],[.106,57,1.5],[.21,62,1.3],[.32,66,1.24],[.42,69,1.3],[.63,74,1.8,2],[1.9,71,.67],[2.53,69,1.2],[3.19,66,.49],[3.74,62,1.2]]],
  ],
  dream: [
    ['flute',.23,[[0,71,.55],[.64,74,.43],[1.12,76,.67,2],[1.86,74,.41],[2.29,71,.4],[2.72,69,.9,2],[3.78,74,1.13]],.53],
    ['bow',.1,[[0,59,1.11,2],[1.24,62,.55],[1.88,64,1.06,2],[3.14,66,.53],[3.76,69,1.14,2]],.42],
  ],
  memory: [
    ['wood',.26,[[0,69,.17],[.42,80,.12],[.61,78,.11],[1.19,62,.21],[1.74,78,.12],[1.87,81,.18],[2.43,66,.19],[3.12,78,.17],[3.68,77,.1],[3.79,74,.18],[4.37,69,.14]],.068],
    ['flute',.18,[[0,74,.56,2],[.65,78,.88],[1.84,74,.53,2],[2.48,78,.65],[3.18,76,.54],[3.76,74,1.21]],.51],
  ],
}
export function tradeTheme(key, choice) {
  const notes = [motives[key][choice]]
  if (key === 'memory' && choice === 0)
    notes.push([
      'lute',
      -0.27,
      [
        [0, 67, 1.4],
        [1.26, 69, 1.2],
        [2.5, 66, 1.07],
        [3.76, 62, 1.2],
      ],
      0.66,
    ])
  return notes
}
export const concertLength = 18
export function nineShadows(choices) {
  const song = []
  for (const [i, key] of ['moon', 'dream', 'memory'].entries()) {
    for (const [voice, pan, notes, gain] of tradeTheme(key, choices[key]))
      song.push([voice, pan, notes.map(([t, ...rest]) => [t + 5 * i, ...rest]), gain])
  }
  const bass = [],
    strings = [],
    plucks = []
  for (const [i, chord] of [...'DGBDBEADGADDDD'].entries()) {
    const [root, fifth, third] = harmony[chord]
    const t = i * 1.25
    bass.push([t, root, Math.min(2, concertLength - t)], [t + 0.42, fifth, 1.22])
    strings.push([t, root, 1.42])
    if (i > 2 && i < 12) plucks.push([t + 0.63, third, 1.1], [t + 1.04, fifth + 12, 0.53])
  }
  song.push(
    ['harp', -0.24, bass, 0.47],
    ['cello', 0.28, strings, 0.19],
    ['zither', -0.36, plucks, 0.35],
    [
      'lute',
      -0.04,
      [
        [15, 66, 0.5],
        [15.21, 69, 0.45],
        [15.42, 71, 0.56, 2],
        [15.87, 69, 0.33],
        [16.25, 62, 1.7],
      ],
    ],
    [
      'flute',
      0.31,
      [
        [15.43, 78, 0.5],
        [16.25, 74, 1.56, 2],
      ],
      0.44,
    ],
  )
  return song
}
// prettier-ignore
export const marketCalls = {
  kettle:[['flute',.23,[[0,74,.52,2],[.62,78,.92],[1.84,74,.51,2],[2.47,78,.78]],.36]],
  bath: [
    ['harp',.16,[[0,45,1.24],[.37,54,1.18],[.75,62,1.53],[2.47,50,1.96],[2.94,57,1.78]],.51],
    ['wood',-.16,[[1.08,66,.17],[1.48,71,.19],[1.89,78,.26]],.112],
    ['lute',.22,[[1.11,66,.53],[1.51,71,.52],[1.93,78,.61],[2.52,74,1.13,2],[3.28,69,1.15]],.64],
  ],
  skyTea: [
    ['harp',-.25,[[0,38,2.5],[.43,45,2],[.85,54,1.9],[2.5,43,2.1],[2.92,50,1.5],[3.33,59,1.6],[5,38,2.9],[5.63,57,1.9]]],
    ['bow',.04,[[.35,66,1.12,2],[1.61,69,.59],[2.26,71,1.34,2],[3.76,69,.86],[4.96,62,2.6,2]],.4],
    ['zither',-.12,[[4.85,62,1.89],[5.26,66,2],[5.67,69,2],[6.11,74,2]]],
  ],
  rise: [
    ['zither',-.35,[[0,50,1.6],[.23,54,1.6],[.45,57,1.6],[.68,62,1.8],[1,66,1.52],[1.45,69,1.55],[1.94,71,1.72,2],[2.5,74,2]]],
    ['flute',.24,[[1.87,69,.4],[2.55,71,.48],[3.16,74,1.03,2],[4.36,76,.47],[4.97,78,1.7,2]],.54],
  ],
}
