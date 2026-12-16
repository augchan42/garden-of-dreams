import { courtDuration, courtScore, palaceCalls, palette } from './palace/score.js'
import { dialogue } from './speech.js'
import { percussion } from './palace/sound.js'
import { marketCalls, marketDuration, marketScore } from './market/score.js'
import samples from './instruments.mp3?inline'
import { transport, gusts, reeds } from './score.js'

// Four seconds per note in one mono recording. Fractional MIDI roots correct
// the tuning of the individual instruments. See README for sources.
const bank = {
  zither: [50.97, 61.37, 65.91, 71, 75.03, 78],
  flute: [64, 69, 72, 76],
  cello: [40, 47, 50, 57],
  violin: [57, 62, 69],
  harp: [37.94, 44.93, 51.95, 58.87],
}
const instruments = {}
let offset = 0
for (const [name, pitches] of Object.entries(bank))
  instruments[name] = pitches.map((pitch) => ({ pitch, start: 4 * offset++ + 0.036 }))

export async function loadNotes(ctx) {
  // No fetch, including on file:// and in the standalone build.
  const bytes = Uint8Array.from(atob(samples.split(',')[1]), (c) => c.charCodeAt(0))
  const buffer = await ctx.decodeAudioData(bytes.buffer)
  if (Math.abs(buffer.duration - offset * 4) > 0.1) throw Error('Incomplete instrument bank')
  return buffer
}

// Entries are [delay in seconds, MIDI pitch, length, optional upward slide].
// The matching inscriptions share a rhythm. Reading both joins their phrases.
const jade = [
  [0, 62, 1.7],
  [0.37, 66, 1.5],
  [0.75, 69, 1.7],
  [1.5, 71, 2, 2],
]
const gold = [
  [0, 74, 1.7],
  [0.37, 71, 1.5],
  [0.75, 69, 1.7],
  [1.5, 66, 2],
]
const breath = (i, t = 0, length = 1.32) => [
  'flute',
  (i - 1) * 0.52,
  [[t, reeds[i], length, length > 1 ? 1 : 0]],
]
// prettier-ignore
const calls = {
  ...marketCalls,
  ...palaceCalls,
  gourd: [['harp', -.35, [[0,50,2.8],[.38,57,2.23],[.8,64,1.52],[3.1,47,2.7],[3.46,54,2],[3.8,62,1.88],[6.14,43,2.5],[6.58,50,2.2],[7,59,1.6],[9.12,50,2.85],[9.57,57,2]]],
    ['zither', .25, [[.82,66,1.4],[1.58,69,.6],[1.97,71,2,2],[3.16,69,.7],[3.88,66,1.1],[4.69,62,1.8]]],
    ['flute', -.07, [[5.25,64,.68],[6.04,66,.74,2],[6.87,69,.38],[7.25,71,.97],[8.32,69,.63],[9.04,74,2.7,2]]]],
  shade: [['harp', .23, [[0,59,2.62],[.51,54,2.22],[1.06,50,2.29],[1.62,47,2.63]]]],
  dreaming: [['zither', -.41, [[0,62,1.6],[.17,66,1.42],[.34,69,1.21],[.52,71,1.4],[.71,74,1.66],[.89,78,2.45,2],[4.91,74,1.47],[5.11,76,1.3],[5.38,81,1.61],[7.86,71,.81],[8.61,69,1.8],[10,62,2.43]]],
    ['flute', .31, [[1.48,71,.44],[1.96,74,.51],[2.51,78,1.46,2],[4.09,76,.47],[4.58,74,.88],[5.54,71,1.17],[6.88,69,.48],[7.4,66,1.13,2],[8.6,64,1.18],[9.94,62,2.4]]]],
  wind: gusts.map(([at,i,length])=>breath(i,at,length)),
  return: [['harp', .3, [[0,50,2.88],[.47,57,1.85],[.89,64,1.96],[2.86,50,2.6]]],
    ['zither',-.2,[[.84,74,1.2],[1.58,71,.82],[2.04,69,.71],[2.9,66,1.6,2],[4.48,62,2]]]],
  wings: [['zither', -.55, [[0, 71, .62], [.16, 74, .72], [.34, 78, 1.1]]],
          ['zither', .55, [[.79, 69, .62], [.96, 71, .72], [1.15, 76, 1.7]]]],
  jade: [['zither', -.33, jade]],
  gold: [['zither', .33, gold]],
  pair: [['zither', -.33, jade], ['zither', .33, gold.map(([t, ...n]) => [t + 2.35, ...n])]],
  kite: [['harp', -.2, [[0, 50, 2], [.5, 57, 2], [.85, 62, 2]]],
         ['zither', .37, [[1.3, 66, 1], [1.55, 69, 1], [1.75, 71, 1], [1.88, 74, 2], [2, 81, 2]]]],
  tears: [['zither', -.3, [[0, 78, 2], [.52, 76, 2], [1.2, 74, 2], [2.23, 71, 2]]],
          ['flute', .18, [[2.8, 69, .95], [3.8, 66, .6], [4.4, 64, .61], [5, 62, 2.3]]]],
  flowers: [['zither', -.26, [[0, 69, 1.4], [.58, 66, 1.6], [1.25, 62, 2.4], [2.3, 59, 2]]]],
  bridge: [['zither', -.72, [[.14, 71, 2], [.55, 78, 2.3]]]],
  crane: [['harp', -.25, [[1.1, 50, 2.3], [1.34, 57, 2.5], [1.6, 64, 2.4]]],
          ['flute', .17, [[1.88, 66, .8, 2], [2.7, 69, .42], [3.14, 74, 1.66], [4.95, 71, .8], [5.8, 69, 2, 2]]]],
  bamboo: [['flute', .45, [[0, 69, .9], [.94, 71, .45], [1.4, 74, 1.34, 2], [2.87, 66, .89], [3.8, 64, 1.45]]]],
  tea: [['harp', .13, [[0, 62, 2], [.44, 69, 2]]]],
  lanterns: [['zither', -.36, [[0, 57, 2], [.4, 62, 2], [.8, 66, 2], [1.6, 71, 2, 2], [2.4, 74, 2]]],
             ['flute', .21, [[3, 76, .56], [3.6, 78, 1.35, 2], [5, 76, .6], [5.6, 74, 2.15]]]],
}

// The same mixer runs in a live AudioContext and the offline sound check.
export function ensemble(ctx, output, recording) {
  const bus = (to, gain = 1) => {
    const node = ctx.createGain()
    node.gain.value = gain
    node.connect(to)
    return node
  }
  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = -14
  compressor.knee.value = 10
  compressor.ratio.value = 4
  compressor.attack.value = 0.006
  compressor.release.value = 0.28
  compressor.connect(output)
  const mix = bus(compressor, 0.91)
  const reverb = ctx.createConvolver()
  const impulse = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    for (let i = Math.floor(0.033 * ctx.sampleRate); i < data.length; i++)
      data[i] = (Math.random() - 0.5) * (1 - i / data.length) ** 5
  }
  reverb.buffer = impulse
  const warmth = ctx.createBiquadFilter()
  warmth.frequency.value = 4200
  reverb.connect(warmth).connect(bus(mix, 0.61))
  // Keep the voice level independent of all three scores and their cues.
  const score = bus(mix)
  const stage = () => {
    const node = bus(score)
    node.connect(reverb)
    return node
  }
  // The room sound continues through speech. A recording briefly softens
  // the dry instruments without changing a discovery's own volume automation.
  const voiceBus = bus(mix)
  voiceBus.connect(bus(reverb, 0.213))
  const voices = dialogue(ctx, voiceBus, (speaking) => {
    score.gain.setTargetAtTime(speaking ? 0.54 : 1, ctx.currentTime, speaking ? 0.04 : 0.21)
  })
  let lead, backing, scheduleNotes
  // Model the resonances of a small hollow wood block. Pitch the lower
  // block down for the pulse and leave room for the plucked melody.
  function knock(at, to, pitch, length, gain, pan) {
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    panner.connect(to)
    for (const [ratio, level] of [
      [1, 1],
      [2.61, 0.34],
      [4.1, 0.13],
    ]) {
      const osc = ctx.createOscillator()
      const hz = 440 * 2 ** ((pitch - 69) / 12) * ratio
      osc.frequency.setValueAtTime(hz * 1.13, at)
      osc.frequency.exponentialRampToValueAtTime(hz, at + 0.017)
      const amp = bus(panner)
      amp.gain.setValueAtTime(0, at)
      amp.gain.linearRampToValueAtTime(gain * level * 2.05, at + 0.002)
      amp.gain.exponentialRampToValueAtTime(0.00001, at + length / Math.sqrt(ratio))
      osc.connect(amp)
      osc.start(at)
      osc.stop(at + length)
    }
  }

  function play({ voice, pitch, length, gain, pan, scoop = 0 }, at, to) {
    if (['bronze', 'barrel', 'drop'].includes(voice))
      return percussion(ctx, voice, at, to, pitch, length, gain, pan)
    if (voice === 'wood') return knock(at, to, pitch, length, gain, pan)
    const muted = voice === 'qin'
    if (muted) voice = 'zither'
    const short = voice === 'lute'
    const bowed = voice === 'bow'
    if (short) voice = 'zither'
    if (bowed) voice = 'violin'
    if (voice === 'zither') gain *= 1 - 0.24 * Math.max(0, Math.min(1, (pitch - 66) / 12))
    const src = ctx.createBufferSource()
    const slot = instruments[voice].reduce((a, b) =>
      Math.abs(a.pitch - pitch) < Math.abs(b.pitch - pitch) ? a : b,
    )
    const rate = 2 ** ((pitch - slot.pitch) / 12)
    const plucked = voice === 'zither' || voice === 'harp'
    const flute = voice === 'flute'
    const attack = plucked ? 0.004 : flute ? 0.055 : bowed ? 0.12 : 0.52
    const life = Math.min(
      length + (short ? 0.16 : plucked ? 0.57 : flute ? 0.16 : 0.44),
      3.87 / rate,
    )
    const end = at + life
    src.buffer = recording
    src.playbackRate.value = rate
    if (scoop) {
      src.detune.setValueAtTime(-100 * scoop, at)
      src.detune.linearRampToValueAtTime(0, at + (flute || short ? 0.094 : 0.185))
    }
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    if (bowed) {
      for (let t = 0.22; t < life; t += 0.093)
        src.detune.linearRampToValueAtTime(14 * Math.sin(t * 33.78 - 6), at + t)
    }
    const amp = bus(panner)
    const env = amp.gain
    env.setValueAtTime(0, at)
    env.linearRampToValueAtTime(gain, at + attack)
    env.linearRampToValueAtTime(
      gain * (short ? 0.29 : plucked ? 0.52 : 0.88),
      end - Math.min(life * 0.35, plucked ? 0.39 : flute ? 0.18 : 0.75),
    )
    env.linearRampToValueAtTime(0, end)
    if (muted) {
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = 1390
      filter.Q.value = 0.32
      src.connect(filter).connect(amp)
    } else src.connect(amp)
    panner.connect(to)
    src.start(at, slot.start)
    src.stop(end)
    return end
  }
  let lastCall
  let strokes
  function changeScore(place = 'garden') {
    const market = place === 'market'
    const palace = place === 'palace'
    const now = ctx.currentTime
    // Notes already scheduled on the audio clock must fade with their old bus.
    for (const node of [lead, backing, lastCall, strokes]) {
      if (!node) continue
      node.gain.cancelScheduledValues(now)
      node.gain.setTargetAtTime(0, now, 0.095)
    }
    lastCall = null
    strokes = stage()
    lead = stage()
    backing = stage()
    scheduleNotes = transport(
      now + 0.06,
      (note, at) => {
        const solo = ['flute', 'zither', 'lute', 'bow', 'qin'].includes(note.voice)
        play(note, at, solo ? lead : backing)
      },
      palace ? courtScore : market ? marketScore : undefined,
      palace ? courtDuration : market ? marketDuration : undefined,
    )
  }
  changeScore()
  function strikePalace(i) {
    play(palette[i], ctx.currentTime + 0.008, strokes)
  }
  const schedule = (...args) => scheduleNotes(...args)
  function cue(key, phrase = calls[key], offset = 0) {
    const at = ctx.currentTime + 0.025
    // A new interaction can interrupt a call, even when replaying from the book.
    if (lastCall) lastCall.gain.setTargetAtTime(0, at, 0.055)
    const call = stage()
    lastCall = call
    let tail = 0,
      end = at
    for (const [voice, pan, notes, level] of phrase) {
      for (const [start, pitch, length, scoop] of notes) {
        const delay = start - offset
        if (delay < 0) continue
        const stopAt = play(
          { voice, pitch, length, gain: level ?? (voice === 'flute' ? 0.59 : 0.75), pan, scoop },
          at + delay,
          call,
        )
        // Sample releases can outlast the written note. Percussion ends on the beat.
        end = Math.max(end, stopAt ?? at + delay + length)
        tail = Math.max(tail, delay + length)
      }
    }
    for (const [node, amount] of [
      [lead, 0.09],
      [
        backing,
        ['peng', 'shadows', 'fourSeas', 'procession'].includes(key) ? 0.06 : tail > 8 ? 0.38 : 0.65,
      ],
    ]) {
      node.gain.cancelScheduledValues(at)
      node.gain.setTargetAtTime(amount, at, 0.081)
      node.gain.setTargetAtTime(1, at + Math.max(0, tail - 0.2), 0.47)
    }
    return {
      end,
      stop() {
        // Closing the book can coincide with the palace concert resuming.
        if (lastCall === call) hush()
      },
    }
  }
  function hush() {
    lastCall?.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
    for (const node of [lead, backing]) {
      node.gain.cancelScheduledValues(ctx.currentTime)
      node.gain.setTargetAtTime(1, ctx.currentTime, 0.1)
    }
  }
  const bells = stage()
  function chime(pitch, pan) {
    const at = ctx.currentTime + 0.008
    const fundamental = 440 * 2 ** ((pitch - 69) / 12)
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    panner.connect(bells)
    // A short upper partial and the slower beat of two nearly tuned tubes.
    for (const [ratio, level, life] of [
      [1, 0.15, 2.5],
      [1.004, 0.06, 1.8],
      [2.73, 0.039, 0.64],
      [5.12, 0.017, 0.22],
    ]) {
      const osc = ctx.createOscillator()
      const amp = bus(panner)
      osc.frequency.value = fundamental * ratio
      amp.gain.setValueAtTime(0, at)
      amp.gain.linearRampToValueAtTime(level, at + 0.005)
      amp.gain.exponentialRampToValueAtTime(0.0001, at + life)
      osc.connect(amp)
      osc.start(at)
      osc.stop(at + life)
    }
    lastCall?.gain.setTargetAtTime(0, at, 0.07)
    lead.gain.cancelScheduledValues(at)
    lead.gain.setTargetAtTime(0.12, at, 0.07)
    lead.gain.setTargetAtTime(1, at + 1.4, 0.43)
  }
  function answer(pitches) {
    const notes = pitches.map((pitch, i) => [
      i * 0.46,
      pitch,
      i === pitches.length - 1 ? 1.45 : 0.44,
    ])
    cue('answer', [['flute', 0.47, notes]])
  }
  const blow = (i) => cue('reed', [breath(i)])
  return { voices, schedule, changeScore, strikePalace, cue, hush, chime, answer, blow }
}
