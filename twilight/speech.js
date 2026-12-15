import { jawTrack } from './voices/timing.js'

// Original wordless dialogue. A lip buzz goes through a moving resonance,
// like opening and closing a mute over the bell of a brass instrument.
// Pitch in Hz, syllable length, mute opening, level and stereo position.
const cast = {
  moon: [154, 0.236, 0.97, 0.157, -0.111],
  dream: [196, 0.174, 1.14, 0.14, 0.125],
  memory: [113, 0.271, 0.85, 0.175, -0.097],
  shadows: [170, 0.242, 1.11, 0.152, 0],
  skyTea: [143, 0.205, 0.923, 0.15, 0.05],
  jelly: [221, 0.155, 1.174, 0.136, -0.073],
  carp: [134, 0.193, 1.05, 0.156, 0.135],
  king: [91, 0.308, 0.834, 0.193, 0],
  wings: [159, 0.217, 0.763, 0.102, -0.344],
  zhou: [128, 0.298, 0.823, 0.139, 0.02],
}

// Give each line a repeatable rhythm. Compress a few words into each sound,
// keeping pauses, changing stress and the rising end of a question.
export function inflection(speaker, line) {
  const profile = cast[speaker]
  if (!profile || !line) return []
  const [pitch, pace, color] = profile
  const words = line.match(/[\p{L}\p{N}’']+[,?!;.:]*/gu) ?? []
  let seed = 8137
  for (const c of line) seed = (Math.imul(seed, 31) + c.codePointAt(0)) >>> 0
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pulses = []
  let at = 0,
    accent = true
  for (let i = 0; i < words.length && at < 2.38;) {
    let w = words[i++]
    while (i < words.length && !/[,?!;.:]$/.test(w) && w.length < 8) w += ' ' + words[i++]
    const ask = w.endsWith('?'),
      end = /[?!.]$/.test(w),
      pause = /[,;:]$/.test(w)
    const length =
      pace * (0.63 + 0.297 * rand() + (accent ? 0.15 : 0) + (end ? 0.346 : 0) + (ask ? 0.14 : 0))
    const tone =
      pitch * 2 ** (((accent ? 2.06 : 0) + (rand() - 0.56) * 4.03 - (end && !ask ? 1.33 : 0)) / 12)
    const lift = ask ? 1.318 : w.endsWith('!') ? 1.098 : end ? 0.807 : 0.88 + rand() * 0.178
    const open = color * (0.82 + 0.19 * rand() + (accent ? 0.091 : 0))
    pulses.push({ at, length, tone, lift, open, strength: accent ? 1 : 0.68 + 0.225 * rand() })
    at += length + (end ? 0.116 : pause ? 0.068 : 0.004)
    accent = end || pause || rand() < 0.247
  }
  return pulses
}
const shape = [
  [0, 0],
  [0.145, 0.28],
  [0.393, 1],
  [0.605, 0.89],
  [0.838, 0.325],
  [1, 0],
]
export function mouth(pulses, time) {
  for (const { at, length, strength } of pulses) {
    const u = (time - at) / length
    if (u < 0) return 0
    if (u >= 1) continue
    for (let i = 1; i < shape.length; i++) {
      const [x, b] = shape[i]
      if (u > x) continue
      const [prev, a] = shape[i - 1]
      return strength * (a + ((b - a) * (u - prev)) / (x - prev))
    }
  }
  return 0
}
export function dialogue(ctx, output, lowerScore) {
  const harmonics = new Float32Array([
    0, 0.59, 0.88, 0.788, 0.606, 0.527, 0.384, 0.292, 0.261, 0.196, 0.152, 0.14, 0.105, 0.086,
    0.077, 0.06, 0.05, 0.035, 0.016,
  ])
  const wave = ctx.createPeriodicWave(new Float32Array(harmonics.length), harmonics)
  let line
  function stop() {
    if (!line) return
    const now = ctx.currentTime
    if (now < line.end) {
      line.gate.gain.setTargetAtTime(0, now, 0.009)
      line.source.stop(now + 0.05)
    }
    if (line.recorded) lowerScore(false)
    line = null
  }
  function begin(id, source, gate, start, duration, animate, clip) {
    const end = start + duration
    line = { id, source, gate, start, end, animate, recorded: !!clip }
    source.onended = () => {
      gate.disconnect()
      if (line?.source !== source) return
      if (clip) lowerScore(false)
      line = null
    }
    if (clip) {
      lowerScore(true)
      source.start(start, clip.offset, duration)
    } else {
      source.start(start)
      source.stop(end + 0.006)
    }
  }
  function speak(id, words, clip) {
    stop()
    if (clip) {
      const { buffer, offset, duration } = clip
      const source = ctx.createBufferSource()
      source.buffer = buffer
      const gate = ctx.createGain()
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = cast[id][4]
      source.connect(stereo).connect(gate).connect(output)
      const animate = jawTrack(buffer.getChannelData(0), buffer.sampleRate, offset, duration)
      const start = ctx.currentTime + 0.035
      // The reply comes from the other side of the paper screen.
      if (clip.replyAt) stereo.pan.setValueAtTime(0.31, start + clip.replyAt)
      begin(id, source, gate, start, duration, animate, clip)
      return
    }
    const pulses = inflection(id, words)
    if (!pulses.length) return
    const [pitch, , , level, pan] = cast[id]
    const source = ctx.createOscillator()
    source.setPeriodicWave(wave)
    const vowel = ctx.createBiquadFilter(),
      shade = ctx.createBiquadFilter()
    vowel.type = 'peaking'
    vowel.Q.value = 2.43
    vowel.gain.value = 14
    shade.type = 'lowpass'
    shade.Q.value = -1
    const amp = ctx.createGain(),
      gate = ctx.createGain(),
      stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    source.connect(vowel).connect(shade).connect(amp).connect(gate).connect(stereo).connect(output)
    const start = ctx.currentTime + 0.02
    for (const { at, tone, length, lift, open, strength } of pulses) {
      const t = start + at
      const contour = [0.898, 0.953, 1.067, 1.025, 1 + (lift - 1) * 0.67, lift]
      for (const [i, [u, k]] of shape.entries()) {
        const when = t + u * length
        const formant = (pitch * 0.88 + 184 + k * 541) * open
        source.frequency.linearRampToValueAtTime(tone * contour[i], when)
        vowel.frequency.exponentialRampToValueAtTime(formant, when)
        shade.frequency.exponentialRampToValueAtTime(formant * 1.478, when)
        amp.gain.linearRampToValueAtTime(level * strength * [0, 0.632, 1, 0.914, 0.542, 0][i], when)
      }
    }
    const last = pulses.at(-1)
    begin(id, source, gate, start, last.at + last.length, (t) => mouth(pulses, t))
  }
  function opening(id) {
    if (!line || line.id !== id || ctx.currentTime >= line.end) return 0
    return line.animate(ctx.currentTime - line.start)
  }
  function elapsed() {
    return line?.recorded ? ctx.currentTime - line.start : null
  }
  return { speak, stop, opening, elapsed }
}
