import { nineShadows, tradeTheme } from './market/score.js'
import { northernTheme } from './score.js'
import { ensemble, loadNotes } from './ensemble.js'
import { recording } from './voices/timing.js'
import { mountCaptions } from './voices/captions.js'
import { recordings } from './voices/recordings.js'

const button = document.querySelector('#sound')
const verse = document.querySelector('#verse')
let ctx, master, music, noise, water, timer, suspendTimer
export let enabled = false
let place = 'garden'
const arrangements = {}

let loadClip, pendingLine, caption
let bookReplay, notesFailed

// The book and mute stop playback. Only a scene or dialogue change
// dismisses the words and replay control.
export function stopSpeech() {
  pendingLine = undefined
  music?.voices.stop()
  caption?.draw(null)
}
export function quietSpeech() {
  stopSpeech()
  caption?.remove()
  caption = undefined
}
export function speak(id, words, target) {
  const take = recording(id, words)
  async function play() {
    stopSpeech()
    // The garden and island dismiss their text automatically. Leave time for
    // the whole clip, including a replay started just before dismissal.
    if (caption && take) caption.remaining = take.zh[1] + 1
    if (!enabled || document.hidden) return
    const request = { play }
    pendingLine = request
    if (!music) return
    const clip = take ? await loadClip(take) : undefined
    // The player may have answered, replayed or walked away during decode.
    if (pendingLine !== request) return
    pendingLine = undefined
    // The first decode can take longer than the pause after the line.
    if (clip && caption) caption.remaining = clip.duration + 1
    music.voices.speak(id, words, clip)
  }
  if (take && target) {
    caption = mountCaptions(target, take, () => {
      if (!enabled) sound(true)
      play()
    })
    caption.actor = id
  }
  play()
}
export function updateCaptions(dt) {
  if (!caption) return
  caption.remaining -= dt
  caption.draw(music?.voices.elapsed() ?? null)
}
export function holdingLine(id) {
  return caption?.actor === id && caption.remaining > 0
}

// Several scenes submit their current subtitle on every frame. A bilingual
// caption has extra text, so compare the original line before replacing it.
export function showVerse(line, voice) {
  if ((verse.dataset.line ?? verse.textContent) === line) return
  if (verse.dataset.line) quietSpeech()
  verse.textContent = line
  if (voice) speak(voice, line, verse)
}
export function speaking(id) {
  return music?.voices.opening(id) ?? 0
}
export function changeMusic(room) {
  quietSpeech()
  quietChimes()
  place = room
  teaSound(null)
  music?.changeScore(place)
  pump()
}
export function palaceStroke(i) {
  if (enabled && !document.hidden) music?.strikePalace(i)
}
export function playMusic(key, phrase, offset = 0) {
  if (phrase) arrangements[key] = phrase
  if (!enabled || document.hidden || !music) return
  music.cue(key, arrangements[key], offset)
  // Let the scene catch up if a long frame drops part of the beat.
  const origin = ctx.currentTime + 0.025 - offset
  return () => ctx.currentTime - origin
}
export function teaSound(memory) {
  if (!water) return
  water.setTargetAtTime(memory === 0 ? 0.202 : 0.032, ctx.currentTime, 0.73)
  if (memory === 1) cue('kettle')
}
export function tradeMusic(key, choice) {
  arrangements[key] = key === 'shadows' ? nineShadows(choice) : tradeTheme(key, choice)
  cue(key)
}

function rustle(hz, gain, pan, at, length) {
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const volume = ctx.createGain()
  const stereo = ctx.createStereoPanner()
  source.buffer = noise
  source.loop = true
  filter.type = 'bandpass'
  filter.frequency.value = hz
  stereo.pan.value = pan
  volume.gain.value = gain
  source.connect(filter).connect(volume).connect(stereo).connect(master)
  source.start(at, Math.random() * noise.duration)
  if (length) {
    volume.gain.setValueAtTime(0, at)
    volume.gain.linearRampToValueAtTime(gain, at + 0.012)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length)
    source.stop(at + length)
  }
  return volume.gain
}

function start() {
  ctx = new AudioContext()
  loadClip = recordings(ctx)
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate * 9, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++)
    data[i] =
      (Math.random() - 0.5) *
      (0.64 +
        0.2 * Math.sin((i * 4 * Math.PI) / data.length) +
        0.16 * Math.sin((i * 14 * Math.PI) / data.length))
  rustle(390, 0.13, -0.32, ctx.currentTime)
  water = rustle(1540, 0.032, 0.32, ctx.currentTime)
  loadNotes(ctx)
    .then((notes) => {
      music = ensemble(ctx, master, notes)
      if (place !== 'garden') music.changeScore(place)
      pendingLine?.play()
      pump()
    })
    .catch((error) => {
      notesFailed = true
      stopReplay()
      console.warn('Music unavailable', error)
    })
}

function pump() {
  if (!enabled || document.hidden || !music) return
  music.schedule(ctx.currentTime)
  // The game clock pauses while reading. Follow the audio clock even when
  // the instrument bank was still loading when the player tapped a seal.
  if (bookReplay) {
    const { name } = bookReplay
    bookReplay.call ??= music.cue(name, name === 'peng' ? lastFlight : arrangements[name])
    if (ctx.currentTime >= bookReplay.call.end) finishReplay()
  }
}

function sync() {
  if (document.hidden) quietChimes()
  clearTimeout(suspendTimer)
  clearInterval(timer)
  const audible = enabled && !document.hidden
  if (!audible) stopSpeech()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(audible ? 1 : 0, ctx.currentTime, audible ? 0.045 : 0.012)
  if (audible) {
    ctx.resume()
    pump()
    timer = setInterval(pump, 125)
  } else {
    master.gain.setValueAtTime(0, ctx.currentTime + 0.073)
    suspendTimer = setTimeout(() => ctx.suspend(), 225)
  }
}

export function sound(toggle = false) {
  if (ctx && !toggle) {
    if (enabled && ctx.state !== 'running') ctx.resume()
    return
  }
  if (!ctx) {
    if (!window.AudioContext) {
      button.hidden = true
      return
    }
    try {
      start()
    } catch (error) {
      button.hidden = true
      console.warn('Sound unavailable', error)
      return
    }
    document.addEventListener('visibilitychange', sync)
  }
  enabled = !enabled
  if (!enabled) {
    finishReplay()
    quietChimes()
    music?.hush()
  }
  sync()
  button.classList.toggle('on', enabled)
  button.setAttribute('aria-label', enabled ? 'Mute sound' : 'Turn sound on')
}
button.onclick = () => sound(true)

export function foot(pan, height) {
  if (!enabled || document.hidden) return
  const at = ctx.currentTime
  const stone = height > 0.8
  water.setTargetAtTime(stone ? 0.085 : 0.032, at, 0.78)
  rustle(stone ? 640 : 315, 0.26, pan, at, 0.18)
  rustle(138, 0.75, pan, at + 0.012, 0.23)
}

const pitches = [62, 64, 66, 69, 71, 74, 76, 78, 81]
let phrase = [],
  answerTimer
export function quietChimes() {
  clearTimeout(answerTimer)
  phrase = []
}
export function strike(index) {
  if (!enabled || !music || document.hidden) return
  const pitch = pitches[index]
  music.chime(pitch, (index - 4) * 0.14)
  phrase.push(pitch)
  if (phrase.length > 5) phrase.shift()
  clearTimeout(answerTimer)
  answerTimer = setTimeout(() => {
    if (phrase.length >= 3) music.answer(phrase)
    phrase = []
  }, 1100)
}

export function hush() {
  music?.hush()
}

export function blow(i) {
  if (!enabled || document.hidden) return
  music?.blow(i)
  rustle(740 + 230 * i, 0.16, (i - 1) * 0.44, ctx.currentTime, 0.92)
}

let lastFlight
export function playFlight(order) {
  lastFlight = northernTheme(order)
  if (enabled && !document.hidden) music?.cue('peng', lastFlight)
}

function finishReplay() {
  const previous = bookReplay
  bookReplay = undefined
  previous?.done()
}

export function stopReplay() {
  bookReplay?.call?.stop()
  finishReplay()
}

export function replay(name, done) {
  if (!enabled) sound(true)
  if (!enabled || document.hidden || notesFailed) return done()
  bookReplay = { name, done }
  pump()
}

export function cue(name) {
  if (!enabled || document.hidden) return
  music?.cue(name, arrangements[name])
  if (name === 'crane') {
    const at = ctx.currentTime + 1.1
    rustle(490, 0.86, -0.07, at, 0.4)
    rustle(2300, 0.32, 0.06, at + 0.04, 0.67)
  }
}
