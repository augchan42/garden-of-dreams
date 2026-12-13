const button = document.querySelector('#sound')
let ctx,
  master,
  echo,
  enabled = false,
  chosen = false
function start() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0.42
  master.connect(ctx.destination)
  echo = ctx.createConvolver()
  const impulse = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() - 0.5) * (1 - i / data.length) ** 4
  }
  echo.buffer = impulse
  echo.connect(master)
  // Filtered wind with a slow swell, and water lapping against the jetty.
  for (let hz of [390, 1580]) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * 8, ctx.sampleRate)
    const samples = buf.getChannelData(0)
    for (let i = 0; i < samples.length; i++)
      samples[i] =
        (Math.random() - 0.5) *
        (0.51 +
          0.23 * Math.sin((i * 4 * Math.PI) / samples.length) +
          0.22 * Math.sin((i * 14 * Math.PI) / samples.length))
    const wind = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      volume = ctx.createGain()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    volume.gain.value = hz > 500 ? 0.064 : 0.29
    wind.buffer = buf
    wind.loop = true
    wind.connect(filter).connect(volume).connect(master)
    wind.start()
  }
}
function note(hz, at, life, gain, attack = 0.012, pan = 0, bend = 1) {
  if (!enabled) return
  const now = ctx.currentTime + at
  const o = ctx.createOscillator(),
    v = ctx.createGain(),
    p = ctx.createStereoPanner()
  p.pan.value = pan
  o.frequency.setValueAtTime(hz * bend, now)
  o.frequency.exponentialRampToValueAtTime(hz, now + 0.17)
  v.gain.setValueAtTime(0, now)
  v.gain.linearRampToValueAtTime(gain, now + attack)
  v.gain.exponentialRampToValueAtTime(0.0001, now + life)
  o.connect(v).connect(p).connect(master)
  p.connect(echo)
  o.start(now)
  o.stop(now + life + 0.1)
}
export function pluck(hz, at = 0, gain = 0.21, pan = 0) {
  for (const [harm, amp] of [
    [1, 1],
    [2, 0.37],
    [3.01, 0.21],
    [5, 0.09],
  ])
    note(hz * harm, at, 5 / Math.sqrt(harm), gain * amp, 0.012, pan, 1.012)
}
export function flute() {
  for (let [at, hz] of [
    [0, 440],
    [1.1, 493.88],
    [1.5, 587.33],
    [3.3, 369.99],
    [4.6, 329.63],
  ]) {
    note(hz, at, 3.7, 0.096, 0.33, 0.5, 0.966)
    note(hz * 2.004, at, 2.5, 0.021, 0.29, 0.48, 0.966)
  }
}
export function foot(pan) {
  note(79, 0, 0.23, 0.12, 0.017, pan, 2.1)
  note(184, 0.029, 0.086, 0.04, 0.004, pan, 1.32)
}
let next = 0,
  i = 0
export function score(time) {
  if (enabled && time >= next) {
    const melody = [146.83, 220, 293.66, 329.63, 220, 123.47, 110, 164.81, 246.94, 220, 146.83, 110]
    pluck(melody[i], 0, 0.132, Math.sin(i) * 0.42)
    if (i % 3 === 0) pluck(73.42, 0.17, 0.12)
    next = time + [2.5, 1.2, 1.6, 4.9, 6.8, 4.3][i % 6]
    i = (i + 1) % melody.length
  }
}
export function sound(toggle = false) {
  if (!toggle && chosen) return
  chosen = true
  if (!ctx) start()
  enabled = !enabled
  if (enabled) ctx.resume()
  else ctx.suspend()
  button.classList.toggle('on', enabled)
  button.setAttribute('aria-label', enabled ? 'Mute sound' : 'Turn sound on')
}
button.onclick = () => sound(true)
