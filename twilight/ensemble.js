import samples from './instruments.mp3?inline'
import { transport } from './score.js'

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
// prettier-ignore
const calls = {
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
  const stage = () => {
    const node = bus(mix)
    node.connect(reverb)
    return node
  }
  const lead = stage()
  const backing = stage()

  function play({ voice, pitch, length, gain, pan, scoop = 0 }, at, to) {
    if (voice === 'zither') gain *= 1 - 0.24 * Math.max(0, Math.min(1, (pitch - 66) / 12))
    const src = ctx.createBufferSource()
    const slot = instruments[voice].reduce((a, b) =>
      Math.abs(a.pitch - pitch) < Math.abs(b.pitch - pitch) ? a : b,
    )
    const rate = 2 ** ((pitch - slot.pitch) / 12)
    const plucked = voice === 'zither' || voice === 'harp'
    const flute = voice === 'flute'
    const attack = plucked ? 0.004 : flute ? 0.055 : 0.52
    const life = Math.min(length + (plucked ? 0.57 : flute ? 0.16 : 0.44), 3.87 / rate)
    const end = at + life
    src.buffer = recording
    src.playbackRate.value = rate
    if (scoop) {
      src.detune.setValueAtTime(-100 * scoop, at)
      src.detune.linearRampToValueAtTime(0, at + (flute ? 0.094 : 0.185))
    }
    const panner = ctx.createStereoPanner()
    panner.pan.value = pan
    const amp = bus(panner)
    const env = amp.gain
    env.setValueAtTime(0, at)
    env.linearRampToValueAtTime(gain, at + attack)
    env.linearRampToValueAtTime(
      gain * (plucked ? 0.52 : 0.88),
      end - Math.min(life * 0.35, plucked ? 0.39 : flute ? 0.18 : 0.75),
    )
    env.linearRampToValueAtTime(0, end)
    src.connect(amp)
    panner.connect(to)
    src.start(at, slot.start)
    src.stop(end)
  }
  const schedule = transport(ctx.currentTime + 0.06, (note, at) => {
    const solo = note.voice === 'flute' || note.voice === 'zither'
    play(note, at, solo ? lead : backing)
  })

  let lastCall
  function cue(key, phrase = calls[key]) {
    const at = ctx.currentTime + 0.025
    // A new interaction can interrupt a call, even when replaying from the book.
    if (lastCall) lastCall.gain.setTargetAtTime(0, at, 0.055)
    const call = stage()
    lastCall = call
    let tail = 0
    for (const [voice, pan, notes] of phrase) {
      for (const [delay, pitch, length, scoop] of notes) {
        play(
          { voice, pitch, length, gain: voice === 'flute' ? 0.59 : 0.75, pan, scoop },
          at + delay,
          call,
        )
        tail = Math.max(tail, delay + length)
      }
    }
    for (const [node, amount] of [
      [lead, 0.09],
      [backing, 0.65],
    ]) {
      node.gain.cancelScheduledValues(at)
      node.gain.setTargetAtTime(amount, at, 0.081)
      node.gain.setTargetAtTime(1, at + tail - 0.2, 0.47)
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
    const notes = pitches.map((pitch, i) => [i * 0.46, pitch, i === pitches.length - 1 ? 1.45 : 0.44])
    cue('answer', [['flute', 0.47, notes]])
  }
  return { schedule, cue, hush, chime, answer }
}
