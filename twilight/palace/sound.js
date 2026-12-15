// Nine resonances give the bronze a bright attack and a slowly beating tail.
// The drum loses tension just after the attack. Its midrange modes keep the
// stroke audible on a phone. A rising pitch makes the small air bubbles.
const partials = {
  bronze: [
    [1, 0.718, 1],
    [1.006, 0.457, 0.882],
    [1.5, 0.247, 0.66],
    [2.038, 0.519, 0.75],
    [2.817, 0.381, 0.631],
    [3.983, 0.217, 0.457],
    [5.455, 0.168, 0.23],
    [7.413, 0.141, 0.194],
    [9.86, 0.081, 0.096],
  ],
  barrel: [
    [1, 0.86, 1],
    [1.621, 0.625, 0.864],
    [2.24, 0.419, 0.664],
    [3.22, 0.33, 0.526],
    [4.76, 0.27, 0.317],
    [6.71, 0.22, 0.219],
    [12.51, 0.149, 0.132],
  ],
  drop: [
    [1, 1, 1],
    [2, 0.273, 0.56],
    [3.008, 0.094, 0.27],
  ],
}
export function percussion(ctx, voice, at, to, pitch, length, gain, pan) {
  const panner = ctx.createStereoPanner()
  panner.pan.value = pan
  panner.connect(to)
  if (voice === 'barrel') {
    // A short brush of noise represents the mallet against the drumhead.
    const sample = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.056), ctx.sampleRate)
    const data = sample.getChannelData(0)
    for (let j = 0; j < data.length; j++)
      data[j] = gain * 0.871 * (Math.random() - 0.5) * (1 - j / data.length) ** 4
    const skin = ctx.createBufferSource()
    const band = ctx.createBiquadFilter()
    band.type = 'lowpass'
    band.frequency.value = 2865
    skin.buffer = sample
    skin.connect(band).connect(panner)
    skin.start(at)
  }
  const f = 440 * 2 ** ((pitch - 69) / 12)
  for (const [ratio, level, decay] of partials[voice]) {
    const oscillator = ctx.createOscillator(),
      amp = ctx.createGain()
    const hz = f * ratio
    const end = at + length * decay
    const drum = voice === 'barrel',
      bubble = voice === 'drop'
    oscillator.frequency.setValueAtTime(hz * (drum ? 1.36 : bubble ? 0.641 : 1.01), at)
    oscillator.frequency.exponentialRampToValueAtTime(
      hz,
      at + (drum ? 0.042 : bubble ? 0.086 : 0.005),
    )
    amp.gain.setValueAtTime(0, at)
    amp.gain.linearRampToValueAtTime(
      gain * level * (drum ? 1.73 : 1.053),
      at + (drum ? 0.002 : 0.007),
    )
    amp.gain.exponentialRampToValueAtTime(
      gain * level * (voice === 'bronze' ? 0.124 : 0.063),
      at + length * decay * 0.442,
    )
    amp.gain.exponentialRampToValueAtTime(0.00001, end)
    oscillator.connect(amp).connect(panner)
    oscillator.start(at)
    oscillator.stop(end)
  }
}
