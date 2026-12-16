import * as T from 'three'
import { camera, lens, setVenue, uniforms } from '../render.js'
import { aim, turn } from '../tour.js'
import {
  teaSound,
  changeMusic,
  tradeMusic,
  cue,
  foot,
  speak,
  showVerse,
  quietSpeech,
  speaking,
} from '../audio.js'
import { remember } from '../secrets.js'
import { street } from './street.js'
import { stage, bathStop, counterX, nextStop, offerQuestion, stops, teaHeight, teaZ } from './trades.js'
import { concertLength } from './score.js'

const { sin, cos, hypot, PI } = Math
const { clamp, smoothstep, lerp } = T.MathUtils
const coarse = matchMedia('(pointer:coarse)')
const byId = (id) => document.getElementById(id)
const canvas = document.querySelector('canvas')
const action = byId('action'),
  verse = byId('verse'),
  tour = byId('tour'),
  dialogue = byId('dialogue')
const offerButtons = [byId('first'), byId('second')]
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
const atCounter = (s) => ({ x: s.side * counterX, z: s.z })
const entrance = () => ({ x: 0, y: 1.58, z: 11.98, yaw: 0, pitch: 0.115 })
const seat = () => ({
  x: camera.aspect < 0.78 ? 0.112 : 0,
  y: teaHeight + 1.592,
  z: teaZ + Math.max(2.38, 1.17 / (Math.tan((camera.fov * PI) / 360) * camera.aspect)),
  yaw: 0,
  pitch: -0.211,
})

function destination(stop) {
  if (stop === bathStop)
    return {
      x: 0.241,
      y: 1.622,
      z: stop.z + 0.36,
      yaw: -1.44,
      pitch: innerHeight < 430 ? -0.294 : -0.155,
    }
  if (stop === stage) return { x: 0, y: 1.584, z: -3.81, yaw: 0, pitch: 0.098 }
  const x = stop.side * (camera.aspect < 0.78 ? 0.297 : 0.614),
    z = stop.z + 0.67
  return {
    x,
    y: 1.574,
    z,
    yaw: aim(x, z, stop.side * counterX, stop.z),
    pitch: innerHeight < 430 ? -0.222 : camera.aspect < 0.78 ? -0.166 : -0.132,
  }
}

// An optional guided approach uses the same street as free walking. It ends
// facing the chosen fox and can be cancelled without changing any trades.
function approach(from, to, u) {
  const k = smoothstep(u, 0, 1)
  const x = lerp(from.x, to.x, k),
    z = lerp(from.z, to.z, k)
  const path = aim(from.x, from.z, to.x, to.z)
  const face = distance(from, to) < 1.8 ? from.yaw : turn(from.yaw, path, smoothstep(u, 0, 0.46))
  return {
    x,
    y: lerp(from.y, to.y, k) + 0.022 * sin(k * distance(from, to) * 9) * sin(PI * k),
    z,
    yaw: turn(face, to.yaw, smoothstep(u, 0.34, 1)),
    pitch: lerp(from.pitch, to.pitch, k),
  }
}

function nearby(pose, choices) {
  let best = nextStop(choices),
    nearest = Infinity
  for (const stop of stops) {
    const target = atCounter(stop)
    const d = distance(pose, target)
    const facing = cos(pose.yaw - aim(pose.x, pose.z, target.x, target.z))
    if (d < (stop === stage ? 6.17 : 3.83) && facing > 0.42 && d < nearest) {
      best = stop
      nearest = d
    }
  }
  return best
}

export function visit(choices) {
  let venue,
    mode = 'home',
    pose,
    focus,
    start,
    tripTime,
    elapsed = 0,
    age = 0,
    arrived = 0
  let stride = 0,
    pace = 0,
    saved,
    started = false,
    bathAt = null
  const lampPoint = new T.Vector3()
  const projected = new T.Vector3()
  const change = (next) => {
    quietSpeech()
    mode = next
    age = 0
    dialogue.hidden = true
    action.hidden = true
    verse.style.opacity = 0
  }
  function prompt(label = '', line = '', voice) {
    const button = label + (coarse.matches ? '' : '　 E')
    action.hidden = !label
    if (label && action.textContent !== button) action.textContent = button
    showVerse(line, voice)
    verse.style.opacity = line ? 1 : 0
  }
  function say(speaker, text, first, second) {
    byId('speaker').textContent = speaker
    byId('words').textContent = text
    offerButtons[0].textContent = first
    offerButtons[1].textContent = second
    dialogue.hidden = false
    if (focus !== bathStop) speak(focus.key, text, byId('words'))
  }
  function enter() {
    if (mode !== 'home') return
    saved = {
      canvas: canvas.getAttribute('aria-label'),
      title: tour.title,
      text: tour.textContent,
      playing: document.body.classList.contains('playing'),
    }
    venue ??= street()
    canvas.setAttribute('aria-label', 'Walk through Fox Spirit Night Market')
    change('lane')
    focus = null
    pose = entrance()
    if (bathAt != null) bathAt = -5
    stride = elapsed = pace = 0
    started = false
    venue.lamp.position.set(1.01, 1.116, 7.91)
    setVenue(venue)
    changeMusic('market')
    document.body.classList.add('playing', 'market')
    action.classList.remove('secret', 'voyage')
    tour.title = 'Leave market (G)'
    tour.textContent = 'Leave market　↩'
    byId('gate').hidden = true
    uniforms.blink.value = 1
  }
  function leave() {
    if (mode === 'home') return
    change('home')
    document.body.classList.remove('market')
    document.body.classList.toggle('playing', saved.playing)
    tour.textContent = saved.text
    canvas.setAttribute('aria-label', saved.canvas)
    tour.title = saved.title
    tour.blur()
    uniforms.blink.value = 0
    changeMusic('garden')
    setVenue(null)
  }
  function go(stop) {
    if (stop === stage && nextStop(choices) !== stage) {
      focus = stage
      change('waiting')
      say(
        'Lady Ying · Nine shadows',
        '“My shadows each want a tune. Bring me moonlight, a dream and a memory.”',
        'Find ' + nextStop(choices).seller,
        'Keep walking',
      )
      return
    }
    focus = stop
    start = { ...pose }
    const to = destination(stop)
    const rotate = Math.abs(turn(start.yaw, to.yaw, 1) - start.yaw)
    tripTime = clamp(Math.max(distance(start, to) * 0.415 + 0.68, 0.47 + 0.66 * rotate), 0.86, 6.9)
    change('approach')
  }
  function reached() {
    if (focus === stage) {
      change('play')
      remember('shadows')
      tradeMusic('shadows', choices)
      return
    }
    if (focus === bathStop) {
      change('offer')
      say(
        'The citrus bath · 橘子湯',
        'The little capybara nudges a tangerine your way. Its mother closes her eyes.',
        'Balance it on her head',
        'Let them soak',
      )
      return
    }
    change('offer')
    const question = offerQuestion(focus, choices[focus.key])
    say(focus.seller + ' · ' + focus.goods, question, ...focus.offers.map((o) => o.label))
  }
  function lane() {
    change('lane')
    started = true
    focus = null
  }
  function choose(i) {
    if (mode === 'reply' || mode === 'waiting') {
      if (i === 0) go(nextStop(choices))
      else if (focus?.key === 'moon') go(bathStop)
      else lane()
      return
    }
    if (mode !== 'offer') return
    if (focus === bathStop) {
      if (i === 1) return lane()
      bathAt = elapsed
      change('soak')
      remember('bath')
      cue('bath')
      return
    }
    choices[focus.key] = i
    remember(focus.key)
    tradeMusic(focus.key, i)
    const offer = focus.offers[i],
      next = nextStop(choices)
    change('reply')
    say(
      focus.seller + ' · ' + offer.label,
      offer.reply,
      next === stage ? 'Hear the musician' : 'Meet ' + next.seller,
      focus.key === 'moon' ? bathStop.goods : 'Keep walking',
    )
  }
  function act() {
    if (mode === 'lane') go(nearby(pose, choices))
    else if (mode === 'reply' || mode === 'waiting') choose(0)
    else if (mode === 'approach') lane()
    else if (mode === 'soak' && age >= 2.52) go(nextStop(choices))
    else if (mode === 'after' || (mode === 'play' && age > 4)) {
      start = { ...pose }
      change('rise')
      cue('rise')
    } else if (mode === 'tea') {
      change('drink')
      remember('skyTea')
      cue('skyTea')
    } else if (mode === 'sky') {
      teaSound(null)
      start = { ...pose }
      change('descend')
      cue('rise')
    }
  }
  function escape() {
    if (['offer', 'waiting', 'reply', 'approach', 'after', 'play', 'soak'].includes(mode)) lane()
    else leave()
  }
  for (const [i, b] of offerButtons.entries()) b.onclick = () => choose(i)
  byId('step-away').onclick = lane

  function tap(x, y) {
    if (mode !== 'lane') return
    // Project against what the player sees. Proximity still uses the walker's pose.
    lens.updateMatrixWorld()
    let best = null,
      nearest = Infinity
    for (const stop of stops) {
      const { x: a, z: b } = atCounter(stop)
      projected.set(a, stop === stage ? 1.84 : 1.46, b).project(lens)
      if (Math.abs(projected.z) > 1) continue
      const d = hypot(
        ((projected.x + 1) * innerWidth) / 2 - x,
        ((1 - projected.y) * innerHeight) / 2 - y,
      )
      const size =
        innerHeight / (2 * Math.tan((lens.fov * PI) / 360) * distance(lens.position, atCounter(stop)))
      if (d < Math.max(32, 0.91 * size) && d < nearest) {
        best = stop
        nearest = d
      }
    }
    if (best) go(best)
  }

  function walk(dt, { sx, sz, spin, fast }) {
    const speed = (fast ? 4.62 : 2.41) / Math.max(1, hypot(sx, sz))
    pose.yaw += spin * 1.88 * dt
    const x = clamp(pose.x + (cos(pose.yaw) * sx + sin(pose.yaw) * sz) * speed * dt, -1.846, 1.846)
    const z = clamp(pose.z + (-sin(pose.yaw) * sx + cos(pose.yaw) * sz) * speed * dt, -6.42, 14.08)
    const length = hypot(x - pose.x, z - pose.z)
    if (length > 0 || spin) started = true
    const last = stride
    stride += length * 4.24
    if (Math.floor(last / PI) !== Math.floor(stride / PI)) foot(cos(stride) * 0.23, 1)
    pace = clamp((length / Math.max(0.001, dt)) * 0.49, 0, 1)
    pose.x = x
    pose.z = z
    pose.y = 1.58 + 0.019 * pace * sin(2 * stride) + 0.008 * sin(elapsed * 1.82)
    const stop = nearby(pose, choices)
    const label =
      stop === stage
        ? 'Meet the musician'
        : stop === bathStop || choices[stop.key] == null
          ? stop.goods
          : 'Trade with ' + stop.seller
    prompt(label, !started && elapsed < 4.6 ? '狐 仙 夜 市\nFox Spirit Night Market' : '')
  }

  function performance() {
    // Begin with all nine silhouettes in view, move in for the second
    // merchant's phrase, then pull back before the lantern takes flight.
    const close = sin(PI * smoothstep(age, 1, concertLength - 1)) ** 2
    pose = destination(stage)
    pose.x = 1.16 * close * sin(age * 0.417)
    pose.z -= close * 2.51
    pose.y += close * 0.153
    pose.yaw = aim(pose.x, pose.z, 0, stage.z)
    pose.pitch -= close * 0.06
    prompt(age > 4 ? 'Ride to the teahouse' : '', age < 2.81 ? '九 影　·　Nine shadows' : '')
    if (age >= concertLength) change('after')
  }

  function flight(up) {
    // Clear the theatre roof before turning towards the floating floor.
    const t = clamp(age / 7.3, 0, 1)
    const u = up ? t : 1 - t
    const a = destination(stage),
      b = seat()
    const climb = smoothstep(u, 0.048, 0.64),
      across = smoothstep(u, 0.416, 1)
    pose = {
      x: b.x * across,
      y: lerp(a.y, b.y, climb) + 0.46 * sin(across * PI),
      z: lerp(lerp(a.z, -5.33, smoothstep(u, 0, 0.33)), b.z, across),
      yaw: 0,
      pitch: lerp(a.pitch, 0.656, smoothstep(u, 0, 0.34)) - 0.867 * smoothstep(u, 0.35, 0.968),
    }
    if (up && u < 0.22) {
      const k = smoothstep(u, 0, 0.22)
      pose.x = lerp(start.x, pose.x, k)
      pose.z = lerp(start.z, pose.z, k)
      pose.yaw = turn(start.yaw, pose.yaw, k)
    }
    if (!up) {
      pose.yaw = turn(start.yaw, 0, smoothstep(t, 0, 0.41))
      pose.pitch = lerp(start.pitch, pose.pitch, smoothstep(t, 0, 0.41))
    }
    if (t === 1) {
      if (up) {
        change('tea')
        teaSound(choices.memory)
      } else lane()
    }
  }
  function tea() {
    pose = seat()
    if (mode === 'tea') {
      prompt(
        'Pour a second cup',
        choices.memory === 0
          ? '“Hear the rain? Your little friend came in to dry off.”'
          : '“The kettle sang. Look who came running.”',
        'skyTea',
      )
      return
    }
    const turnAround = smoothstep(age, 3.72, 7.79)
    pose.yaw = PI * turnAround
    pose.pitch = lerp(-0.211, -0.117, turnAround)
    prompt('', age < 3.63 ? 'The lantern puts both feet on the table.' : '')
    if (age > 8.64) {
      arrived = age
      change('sky')
    }
  }
  function followLamp(dt) {
    const lamp = venue.lamp
    const walk = mode === 'lane' || mode === 'approach' || mode === 'waiting'
    const scale = walk ? 1 : 0.65
    const step = pace * 0.106 * Math.abs(sin(elapsed * 13))
    if (walk) {
      const offset = camera.aspect < 0.85 ? 0.692 : 1.046
      lampPoint.set(
        pose.x + cos(pose.yaw) * offset - sin(pose.yaw) * 4.08,
        0.024 + step,
        pose.z - sin(pose.yaw) * offset - cos(pose.yaw) * 4.08,
      )
      lampPoint.y += 1.07 * (1 - smoothstep(elapsed, 0.76, 1.97))
      lampPoint.x = clamp(lampPoint.x, -1.99, 1.99)
      lampPoint.z = clamp(lampPoint.z, -6.62, 14.45)
    } else if (focus === bathStop) {
      lampPoint.set(1.959, 0.024, 7.59)
    } else if (mode === 'offer' || mode === 'reply') {
      lampPoint.set(focus.side * 2.49, 0.879, focus.z - 0.184)
    } else if (mode === 'play' || mode === 'after') {
      lampPoint.set(0.866, 0.37, stage.z + 0.631)
    } else if (mode === 'rise' || mode === 'descend') {
      const k = smoothstep(age, 0, 1.36)
      lampPoint.set(0.653 * k, pose.y - 0.268 + 0.147 * sin(elapsed * 4), pose.z - 2.17)
    } else {
      const jump = mode === 'tea' ? 0 : mode === 'drink' ? smoothstep(age, 0, 1.47) : 1
      lampPoint.set(
        0.87,
        teaHeight + 0.838 + 0.29 * (1 - jump) + 0.097 * sin(jump * PI),
        teaZ + 0.026,
      )
    }
    const k = 1 - Math.exp(-dt * 4.6)
    lamp.position.lerp(lampPoint, k)
    lamp.scale.setScalar(lerp(lamp.scale.x, scale, k))
    lamp.rotation.y = turn(
      lamp.rotation.y,
      aim(pose.x, pose.z, lamp.position.x, lamp.position.z),
      k,
    )
    lamp.visible = lamp.position.distanceTo(camera.position) > 0.99
  }
  function update(dt, controls) {
    age += dt
    elapsed += dt
    uniforms.blink.value = 1 - smoothstep(elapsed, 0, 0.77)
    pace = 0
    if (mode === 'lane') walk(dt, controls)
    else if (mode === 'reply' || mode === 'offer') pose = destination(focus)
    else if (mode === 'approach') {
      const u = Math.min(1, age / tripTime)
      pose = approach(start, destination(focus), u)
      pace = sin(PI * u)
      prompt('Stop walking')
      if (u >= 1) reached()
    } else if (mode === 'soak' && age >= 2.52) {
      const stop = nextStop(choices)
      prompt(
        stop === stage ? 'Hear the musician' : 'Meet ' + stop.seller,
        'Three bubbles. Neither capybara stirs.',
      )
    } else if (mode === 'play') performance()
    else if (mode === 'after')
      prompt('Ride to the teahouse', '“Your lantern knows the way up.”', 'shadows')
    else if (mode === 'rise' || mode === 'descend') flight(mode === 'rise')
    else if (mode === 'tea' || mode === 'drink') tea()
    else if (mode === 'sky') {
      pose.yaw += controls.spin * 1.88 * dt
      const line =
        choices.dream === 1
          ? 'Little Lu’s carp swim over the roofs.'
          : 'Little Lu’s swallows fly home with the lanterns.'
      prompt('Back to the stalls', age < 4.8 ? line : '')
    }
    camera.position.set(pose.x, pose.y, pose.z)
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
    followLamp(dt)
    const poured = mode === 'drink' ? age : mode === 'sky' ? arrived + age : -1
    venue.animate(elapsed, choices, {
      focus,
      speaking,
      pace,
      land: mode === 'lane',
      song: mode === 'play' ? age : -1,
      tea: poured,
      atTea: mode === 'tea' || poured >= 0,
      bubbles: bathAt == null ? -1 : elapsed - bathAt,
    })
  }
  function look(du, dv) {
    if (mode !== 'lane' && mode !== 'sky') return
    pose.yaw += du
    pose.pitch = clamp(pose.pitch + dv, -1.229, 1.244)
  }
  return {
    enter,
    leave,
    act,
    choose,
    escape,
    look,
    tap,
    update,
    // Move to a close view for the end of the approach and the conversation.
    get walk() {
      if (mode !== 'lane' && !(mode === 'approach' && age < tripTime * 0.79)) return null
      return { scene: venue.scene, floor: 0, stride, guided: mode === 'approach' }
    },
    get active() {
      return mode !== 'home'
    },
    get mode() {
      return mode
    },
  }
}
