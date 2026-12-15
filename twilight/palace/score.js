// A seat for the moon. Forty bars in 3/4, at 75 quarter notes per minute.
// A low plucked phrase arrives before its higher reflection. The turn in
// bars 17–18 is the garden theme, displaced by half a beat.
const beat = 0.8
const harmony = {
  D: [38, 45, 54, 62],
  G: [43, 50, 59, 62],
  B: [47, 54, 62, 66],
  A: [45, 52, 61, 64],
  E: [40, 47, 55, 64],
  F: [42, 49, 57, 61],
  S: [45, 52, 59, 62],
  L: [42, 50, 57, 62],
}
// Each row has two chords and a melody in beats. A fourth value gives
// the starting distance below the note in semitones.
// prettier-ignore
const air=[
 ['BG','qin',[[.02,47,2.33],[.89,54,1.7],[1.51,59,1.83,2],[3.05,62,1.43],[4.57,59,.44],[5,54,1.73]]],
 ['ES','flute',[[.36,64,1.41,2],[1.93,66,.46],[2.39,69,.35],[2.91,71,1.46,2],[4.57,69,1.26]]],
 ['BD','qin',[[0,59,1.4],[1.02,62,.83],[1.46,64,.69],[1.96,66,1.87,2],[3.59,64,.66],[4.06,62,1.68]]],
 ['GA','flute',[[0,66,.43],[.54,67,1.44,1],[2.08,71,.57],[2.98,69,2.11,2]]],
 ['BG','bow',[[0,59,2.13,2],[2.13,62,.67],[2.89,64,1.31,2],[4.36,62,.5],[4.95,59,.95]]],
 ['EA','flute',[[.56,67,1.44,1],[2,69,.45],[2.45,71,.36],[3,76,1.68,2],[4.95,74,.76]]],
 ['DB','flute',[[0,74,.92],[1.01,76,.69],[1.89,78,1.33,2],[3.48,74,.36],[3.97,71,1.71,2]]],
 ['GF','qin',[[0,55,.95],[.49,59,1.26],[1.45,62,1.59],[2.93,61,1.27,2],[4.09,54,1.91]]],

 ['DG','zither',[[.5,66,1.1],[1.51,69,.65],[2.04,71,1.38,2],[3.46,69,.47],[4.06,66,.83],[4.93,64,.49],[5.46,62,1.71]]],
 ['BS','flute',[[.54,74,.83],[1.54,78,.34],[2.03,76,.84],[2.97,74,1.38,2],[4.93,69,.97]]],
 ['EG','zither',[[0,64,1.36],[1.41,67,.44],[2,71,1.39,2],[3.38,74,.66],[4.16,71,1.11],[5.39,67,.41]]],
 ['LA','flute',[[.01,66,1.22],[1.49,69,.98],[2.55,74,.4],[3.02,76,1.71,2],[5,73,.85]]],
 ['BG','bow',[[.06,74,2.23,2],[2.51,71,.43],[3.05,69,1.32],[4.61,67,.29],[4.99,66,.84]]],
 ['EA','flute',[[0,67,.67],[1.06,64,1.23,2],[2.46,66,.37],[3.02,69,.96],[4.08,71,1.76,2]]],
 ['DB','bow',[[.18,69,1.45],[1.81,66,1.04,2],[3.12,62,.86],[4.28,59,1.73]]],
 ['GF','qin',[[0,55,1.72],[1.47,50,1.33],[2.53,47,.85],[3.03,49,1.29,2],[4.47,54,1.72]]],

 ['BG','qin',[[.12,47,1.84],[1.03,54,1.28],[1.55,59,1.37,2],[2.98,62,1.13],[4.09,66,1.28],[5.22,67,.81,1]]],
 ['ES','flute',[[0,71,1.39,2],[1.62,69,.57],[2.39,67,.48],[3,64,2.42]]],
 ['DB','zither',[[0,66,.83],[.48,69,.44],[1,71,1.46,2],[2.49,69,.49],[3.02,66,1.16],[4.21,62,.63],[4.99,59,1.53]]],
 ['EB','flute',[[.23,64,.71],[1,66,.44],[1.53,67,.89],[2.49,66,.45],[3,59,2.35,2]]],
]
export const courtDuration = air.length * 6 * beat
export const courtScore = []
function sound(voice, when, pitch, len, gain, pan, scoop = 0) {
  courtScore.push({ voice, at: when * beat, pitch, length: len * beat, gain, pan, scoop })
}
air.forEach(([changes, solo, notes], row) => {
  const intro = row < 4,
    middle = row >= 8 && row < 15
  const pan = { qin: -0.243, zither: -0.187, flute: 0.21, bow: -0.075 }[solo]
  const gain = { qin: 0.766, zither: 0.641, flute: 0.453, bow: 0.381 }[solo]
  for (const [t, p, l, bend] of notes) {
    sound(solo, row * 6 + t, p, l, gain * (l < 0.59 ? 0.826 : 1), pan, bend)
    if (solo === 'qin' && l > 1.29) {
      sound('harp', row * 6 + t + 0.195, p + 12, l * 0.721, 0.155, 0.51)
    }
  }
  for (const [bar, chord] of [...changes].entries()) {
    const [low, fifth, third, high] = harmony[chord],
      t = row * 6 + bar * 3
    sound('harp', t, low, 3.094, 0.482, 0.06)
    if (row !== 0 && row !== 19) sound('cello', t + 0.041, low, 3.17, intro ? 0.108 : 0.182, 0.25)
    if (row >= 3 && solo !== 'bow' && row !== 19)
      sound('violin', t + 0.114, high, 3.061, middle ? 0.145 : 0.092, -0.337)
    if (row !== 19 || !bar) {
      sound('harp', t + 0.963, fifth, 1.84, 0.284, -0.38)
      sound(solo === 'qin' ? 'harp' : 'qin', t + 1.537, third, 1.65, 0.283, 0.393)
    }
    if (middle || row === 5 || row === 6) {
      sound('zither', t + 2.076, high + 12, 1.12, 0.189, 0.432)
      sound('harp', t + 2.553, third, 0.971, 0.213, -0.35)
      if (!bar && middle) sound('barrel', t, low, 0.686, 0.069, 0.12)
    }
    if ([0, 4, 8, 12, 16].includes(row) && !bar) sound('bronze', t + 0.003, 54, 2.7, 0.068, 0.24)
  }
  if ([1, 5, 11, 15, 17].includes(row)) {
    for (const [j, p] of [78, 76, 71].entries())
      sound('drop', row * 6 + 4.632 + j * 0.397, p, 0.78, 0.05 - j * 0.011, -0.643 + j * 0.605)
  }
})
courtScore.sort((a, b) => a.at - b.at)

// Four strokes form a bar. The same list of attacks cues the instruments
// on screen, the Web Audio player, and the performance saved in the book.
export const beatLength = 0.75
export const finaleLength = 32 * beatLength
export const names = ['Bell', 'Drum', 'Rest']
export const palette = [
  { voice: 'bronze', pitch: 54, length: 2.734, pan: -0.326, gain: 0.194 },
  { voice: 'barrel', pitch: 40, length: 0.83, pan: 0.347, gain: 0.207 },
]
export function fourSeas(pattern) {
  if (pattern.length !== 4 || pattern.some((i) => ![0, 1, 2].includes(i)))
    throw Error('Expected four bell, drum or rest beats')
  const strokes = [],
    phrase = []
  const part = (voice, pan, gain) => {
    const notes = []
    phrase.push([voice, pan, notes, gain])
    return (t, pitch, l, scoop = 0) => notes.push([t * beatLength, pitch, l * beatLength, scoop])
  }
  const percussion = palette.map((v) => part(v.voice, v.pan, v.gain * 0.78))
  const water = part('drop', -0.22, 0.073),
    qin = part('qin', -0.25, 0.627)
  const flute = part('flute', 0.177, 0.517),
    arc = part('bow', -0.104, 0.302)
  const bass = part('harp', -0.078, 0.525),
    strings = part('cello', 0.32, 0.187)
  const pluck = part('zither', 0.29, 0.411)
  for (let bar = 0; bar < 8; bar++) {
    const start = bar * 4
    const [low, fifth, third, high] = harmony['BGESDBGD'[bar]]
    for (let i = 0; i < 4; i++) {
      const t = start + i
      const k = pattern[i]
      if (k < 2 && bar < 7) {
        const { pitch, length } = palette[k]
        percussion[k](t, bar < 2 ? pitch : k ? low : bar === 4 ? 57 : 54, length / beatLength)
        strokes.push({ at: t * beatLength, kind: k })
      }
      if (k === 2 && bar % 2 === 1) water(t + 0.5, [71, 74, 78, 81][i], t === 31 ? 0.46 : 0.82)
      if (bar === 1 || bar === 3 || bar === 5) {
        if (k === 0) pluck(t + 0.52, [high, third + 12, fifth + 12, high][i], 0.76)
        if (k === 1) qin(t + 0.34, [fifth, third, low + 12, fifth][i], 0.55)
      }
    }
    bass(start, low, 3.34)
    if (bar > 0) {
      bass(start + 1.021, fifth, 2.1)
      strings(start + 0.08, low, 3.34)
      if (bar < 7) bass(start + 2.54, third, 1.16)
    }
  }
  // The conductor answers a silent bar with bubbles.
  if (pattern.every((k) => k === 2)) for (let i = 0; i < 4; i++) water(i, 66 + i * 3, 0.81)
  for (const a of [
    [4, 47, 1.48],
    [4.54, 54, 0.79],
    [5.12, 59, 1.78, 2],
    [6.62, 62, 0.91],
    [7.36, 64, 0.51],
    [8, 64, 1.47],
    [9.53, 67, 0.48],
    [10, 71, 1.71, 2],
    [12, 69, 0.83],
    [12.82, 64, 0.7],
    [13.55, 62, 1.64],
    [15.12, 57, 0.81],
    [23.5, 59, 0.51],
    [24, 62, 1.31],
    [25.5, 67, 1.63, 1],
    [27.09, 64, 0.89],
    [28, 62, 2.78],
  ])
    qin(...a)
  for (const a of [
    [8.37, 71, 1.233, 2],
    [9.94, 74, 0.85],
    [11.08, 76, 0.72],
    [12, 74, 1.36, 2],
    [13.51, 71, 0.433],
    [14, 69, 1.66],
    [16.01, 66, 0.74],
    [16.97, 69, 0.37],
    [17.49, 71, 1.266, 2],
    [18.968, 74, 0.583],
    [19.95, 78, 1.912, 2],
    [22.08, 76, 0.779],
    [23, 74, 0.457],
    [23.52, 71, 0.443],
    [24, 74, 1.46, 2],
    [25.71, 71, 0.524],
    [26.57, 69, 0.431],
    [27, 66, 0.893],
    [28, 62, 2.81, 2],
  ])
    flute(...a)
  for (const a of [
    [16.11, 62, 1.8, 2],
    [18, 66, 1.48],
    [20.1, 71, 1.394, 2],
    [21.76, 69, 0.879],
    [23, 66, 0.82],
    [24.063, 67, 1.841, 1],
    [26.07, 64, 1.706],
    [28.03, 62, 2.77],
  ])
    arc(...a)
  for (const [i, p] of [50, 54, 57, 62, 66, 69, 74].entries()) pluck(28 + i * 0.132, p, 2.6)
  const bubbles = phrase
    .find(([voice]) => voice === 'drop')[2]
    .map(([start]) => start)
    .sort((a, b) => a - b)
  return { phrase: phrase.filter(([, , notes]) => notes.length), strokes, bubbles }
}

// The king's procession. Six bars of ascent, two to settle on the roofs.
function procession() {
  const song = []
  const bass = [],
    swell = [],
    run = [],
    drops = []
  for (const [i, c] of [...'DBGSEDGA'].entries()) {
    const [low, fifth, third, high] = harmony[c]
    const start = i * 2.607
    bass.push([start, low, 2.668], [start + 0.662, fifth, 1.581], [start + 1.94, third, 1.218])
    swell.push([start + 0.054, high, 2.685])
    for (const [j, note] of [low + 12, fifth + 12, third + 12, high + 12].entries())
      run.push([start + j * 0.328, note, 1.54])
    if (i % 2 === 0) drops.push([start + 1.265, 81, 1], [start + 1.926, 76, 1])
  }
  song.push(
    ['harp', -0.188, bass, 0.495],
    ['violin', 0.29, swell, 0.139],
    ['zither', -0.39, run, 0.438],
    ['drop', 0.521, drops, 0.064],
  )
  // prettier-ignore
  song.push(['flute',.158,[[.11,69,1.37,2],[1.58,71,.455],[2.046,74,1.58,2],[3.787,76,.496],[4.431,78,1.044,2],
  [5.66,79,1.242,1],[7.059,76,.522],[7.846,74,1.665,2],[9.721,69,.623],
  [10.59,71,.952,2],[11.71,74,.589],[12.35,76,1.265],[13.857,74,.43],[14.385,69,1.12,2],
  [15.671,67,1.141,1],[17.034,64,.58],[17.783,66,.456],[18.322,69,2.554,2]],.491])
  // prettier-ignore
  song.push(['bow',-.083,[[.25,62,1.62],[2.283,66,1.41,2],[4.131,59,1.241],[5.483,62,1.177],[6.849,64,1.8,2],
  [9.216,62,.753],[10.47,64,1.979,2],[13.121,66,1.473,2],[14.776,62,.906],[15.782,59,1.6],[17.567,62,.65],[18.262,61,2.044]],.254])
  return song
}
// prettier-ignore
export const palaceCalls={
 procession:procession(),
  tide:[['harp',-.18,[[0,59,1.71],[.231,54,2.06],[.48,47,2.83],[1.61,42,2.71]],.56],
   ['drop',.371,[[1.21,76,.82],[1.43,71,.78],[1.72,66,1.37],[2.46,59,1.28]],.066],
   ['qin',-.04,[[2.38,47,1.57],[3.17,54,.93],[3.62,59,1.67,2],[4.84,62,1.78]],.69]],
  jelly:[['drop',.347,[[0,66,.683],[.417,71,.734],[.801,76,.897],[1.626,78,.781]],.089],
   ['zither',-.22,[[.051,54,1.39],[.426,59,1.33],[.849,64,1.41],[1.65,66,1.39],[2.117,69,.43],[2.45,71,1.88,2]],.59]],
  carp:[['qin',-.272,[[0,47,1.73],[.56,54,1.41],[1.21,59,.75,2],[2.12,50,1.43],[3.25,54,1.91]],.735],
   ['drop',.253,[[2.17,64,.72],[2.46,69,.62],[2.916,71,.69]],.104],
   ['flute',.167,[[2.62,71,.49,2],[3.14,69,.43],[3.63,66,1.79]],.441]],
  moonGuest:[['bronze',-.162,[[0,50,3.35],[3.19,57,2.46]],.16],['harp',.28,[[0,38,2.87],[.54,45,2.24],[1.27,54,2.116],[2.39,57,2.05],[3.19,62,2.4]],.55],
   ['flute',.131,[[.795,66,.733],[1.592,69,.322],[1.994,71,1.137,2],[3.188,74,2.766,2]],.506]],
}
