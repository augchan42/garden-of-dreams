import * as T from 'three'
import { camera, setVenue, uniforms } from '../render.js'
import { aim, turn } from '../tour.js'
import {
  changeMusic,
  cue,
  hush,
  palaceStroke,
  playMusic,
  enabled,
  speak,
  quietSpeech,
  speaking,
} from '../audio.js'
import { remember } from '../secrets.js'
import {
  entry,
  descent,
  location,
  frame,
  approach,
  destination,
  distance,
  wander,
  performanceView,
  audience,
  flight,
  narrow,
} from './camera.js'
import { journey } from './dragon.js'
import { court } from './court.js'
import { players } from './orchestra.js'
import { clam } from './guide.js'
import { fourSeas, beatLength, finaleLength } from './score.js'
import { invitation, baton, writeBeat } from './invitation.js'

const { hypot, cos, sin, PI } = Math
const { clamp, smoothstep } = T.MathUtils
const coarse = matchMedia('(pointer:coarse)')
const byId = (id) => document.getElementById(id)
const canvas = document.querySelector('canvas')
const action = byId('action'),
  tour = byId('tour'),
  verse = byId('verse'),
  again = byId('again')
const stops = [
  { id: 'jelly', name: 'Open the shell', point: clam },
  { id: 'carp', name: 'Feed the carp', point: [4.49, 2.282, 3.24] },
  { id: 'fourSeas', name: 'Meet the orchestra', point: [0, 1.56, -6.77] },
]
const target = new T.Vector3()
function nearest(x, y, points) {
  camera.updateMatrixWorld()
  let best = -1,
    radius = Infinity
  for (const [i, p] of points.entries()) {
    target.fromArray(p).project(camera)
    if (Math.abs(target.z) > 1) continue
    const d = hypot(((1 + target.x) * innerWidth) / 2 - x, ((1 - target.y) * innerHeight) / 2 - y)
    const scale =
      innerHeight /
      (2 * Math.tan((camera.fov * PI) / 360) * camera.position.distanceTo(target.fromArray(p)))
    const size = Math.max(32, scale * (points === players ? 0.845 : 1.22))
    if (d < size && d < radius) {
      best = i
      radius = d
    }
  }
  return best
}
function prompt(label = '', line = '', alternate = '', voice) {
  const message = label + (coarse.matches ? '' : '　 E')
  if (label && action.textContent !== message) action.textContent = message
  action.hidden = !label
  const second = alternate + (coarse.matches ? '' : '　 R')
  if (alternate && again.textContent !== second) again.textContent = second
  again.hidden = !alternate
  if (verse.textContent !== line) {
    verse.textContent = line
    if (voice) speak(voice, line)
  }
  verse.style.opacity = line ? 1 : 0
}

export function palace() {
  let mode = 'home',
    age = 0,
    t = 0,
    venue,
    pose,
    from,
    saved,
    focus,
    seconds = 0
  let atShell, atCarp, touched, landed, score, openAt, feedAt
  let clock,
    paused = false,
    lastMusic,
    readAt
  const bars = [],
    hits = [-99, -99]
  const guide = new T.Vector3()
  const pad = baton(input, undo)
  function change(next) {
    quietSpeech()
    mode = next
    age = 0
    clock = lastMusic = null
    paused = false
    pad.hide()
    prompt()
  }
  function play(key, phrase) {
    lastMusic = { key, phrase }
    clock = playMusic(key, phrase)
  }
  function enter(bridge) {
    if (mode !== 'home') return
    saved = {
      arrival: location(
        camera.position.x,
        camera.position.y,
        camera.position.z,
        camera.rotation.y,
        camera.rotation.x,
      ),
      canvas: canvas.getAttribute('aria-label'),
      title: tour.title,
      text: tour.textContent,
      playing: document.body.classList.contains('playing'),
      bridge,
    }
    pose = saved.arrival
    from = { ...pose }
    venue ??= court()
    change('dive')
    t = 0
    landed = atShell = atCarp = touched = false
    openAt = feedAt = Infinity
    score = undefined
    bars.length = 0
    hits.fill(-99)
    canvas.setAttribute('aria-label', 'Explore the Dragon King’s Crystal Palace')
    document.body.classList.add('playing', 'palace')
    action.classList.remove('secret', 'voyage')
    tour.title = 'Leave palace (G)'
    tour.textContent = 'Leave palace　↩'
    byId('reflection').hidden = byId('gate').hidden = true
    changeMusic('palace')
  }
  function leave() {
    if (mode === 'home') return
    change('home')
    document.body.classList.remove('palace')
    document.body.classList.toggle('playing', saved.playing)
    canvas.setAttribute('aria-label', saved.canvas)
    tour.title = saved.title
    tour.textContent = saved.text
    tour.blur()
    uniforms.blink.value = uniforms.portal.value = 0
    frame(saved.arrival)
    setVenue(null)
    changeMusic('garden')
  }
  function lane() {
    if (mode === 'play' || mode === 'audience') pose = destination('fourSeas')
    if (mode === 'play') hush()
    change('lane')
    touched = true
  }
  function next() {
    if (!atShell) return 0
    if (!atCarp) return 1
    return 2
  }
  function nearby() {
    if (!touched) return next()
    let best = next(),
      dist = Infinity
    for (const [
      index,
      {
        point: [x, , z],
      },
    ] of stops.entries()) {
      const d = hypot(pose.x - x, pose.z - z)
      if (
        d < (index === 2 ? 6.54 : 4.21) &&
        cos(aim(pose.x, pose.z, x, z) - pose.yaw) > 0.41 &&
        d < dist
      ) {
        best = index
        dist = d
      }
    }
    return best
  }
  function go(index) {
    focus = stops[index].id
    from = { ...pose }
    const to = destination(focus)
    seconds = clamp(
      Math.max(
        0.845 + 0.367 * distance(from, to),
        0.56 + 0.671 * Math.abs(turn(from.yaw, to.yaw, 1) - from.yaw),
      ),
      0.86,
      6.48,
    )
    change('approach')
  }
  function arrive() {
    if (focus === 'fourSeas') return compose()
    change(focus)
    if (focus === 'jelly') {
      openAt = t
      atShell = true
    } else {
      feedAt = t
      atCarp = true
    }
    remember(focus)
    cue(focus)
  }
  function compose() {
    change('compose')
    bars.length = 0
    pose = destination('fourSeas')
    hits.fill(-99)
    refresh()
  }
  function refresh() {
    const full = bars.length === 4
    pad.show(bars)
    prompt(
      full ? 'Call the four seas' : '',
      full ? 'The turtles are ready.' : 'Choose four beats for the turtles.',
    )
  }
  function input(i) {
    if (mode !== 'compose' || !writeBeat(bars, i)) return
    if (i < 2) {
      hits[i] = t
      palaceStroke(i)
    }
    refresh()
  }
  function undo() {
    if (mode !== 'compose' || !bars.length) return
    bars.pop()
    refresh()
  }
  function conduct() {
    if (bars.length !== 4) return
    invitation.splice(0, 4, ...bars)
    score = fourSeas(bars)
    remember('fourSeas')
    change('play')
    play('fourSeas', score.phrase)
  }
  function alternate() {
    if (mode === 'audience') compose()
    else if (mode === 'jelly' || mode === 'carp') lane()
  }
  again.onclick = alternate
  byId('lower-baton').onclick = lane
  function act() {
    if (mode === 'lane') go(nearby())
    else if (mode === 'approach') lane()
    else if (mode === 'jelly' && age > 2.27) go(atCarp ? 2 : 1)
    else if (mode === 'carp' && age > 3.2) go(2)
    else if (mode === 'compose') conduct()
    else if (mode === 'audience') {
      change('ride')
      remember('procession')
      play('procession')
    } else if (mode === 'table') {
      change('gift')
      remember('moonGuest')
      cue('moonGuest')
    } else if (mode === 'gift' && age >= 4.9) {
      change('surface')
    }
  }
  function escape() {
    if (['lane', 'dive', 'ride', 'gift', 'table', 'surface'].includes(mode)) leave()
    else lane()
  }
  function tap(x, y) {
    if (mode === 'lane') {
      const i = nearest(
        x,
        y,
        stops.map((s) => s.point),
      )
      if (i >= 0) go(i)
    } else if (mode === 'compose') {
      const i = nearest(x, y, players)
      if (i >= 0) input(i)
    }
  }
  function dive() {
    if (age >= 1.54 && !landed) {
      landed = true
      cue('tide')
    }
    if (age >= 3.12 && uniforms.portal.value) {
      setVenue(venue)
      remember('tide')
    }
    uniforms.portal.value = age < 3.12 ? 1 : 0
    uniforms.blink.value = smoothstep(age, 2.728, 3.09) * (1 - smoothstep(age, 3.18, 4.072))
    pose = descent(from, saved.bridge, age)
    if (age > 4.01) prompt('', '東 海 龍 宮\nDragon King’s Crystal Palace')
    if (age > 7.31) {
      change('lane')
      pose = entry()
    }
  }
  function walk(dt, controls) {
    if (controls.sx || controls.sz || controls.spin) touched = true
    wander(pose, dt, t, controls)
    const i = nearby()
    const label = i === 0 && atShell ? 'Visit Pearl' : stops[i].name
    prompt(label, !touched && age < 1.223 ? '東 海 龍 宮\nDragon King’s Crystal Palace' : '')
  }
  function conductView() {
    pose = performanceView(age)
    let line = ''
    if (age < 2.53)
      line = bars.every((k) => k === 2) ? 'Count four bubbles.' : '四 海　·　The four seas'
    prompt('', line)
    if (age >= finaleLength) change('audience')
  }
  // On a later visit to the book, a seal can interrupt a performance.
  // Seek the live accompaniment back to the visible beat on closing it.
  function pause() {
    if (paused) return
    paused = true
    readAt = age
    if (lastMusic) hush()
  }
  function update(dt, controls) {
    if (lastMusic && (paused || (!clock && enabled))) {
      clock = playMusic(lastMusic.key, lastMusic.phrase, paused ? readAt : age)
    }
    paused = false
    if (!enabled) clock = undefined
    t += dt
    age = Math.max(age + dt, clock?.() ?? 0)
    if (mode === 'dive') dive()
    else if (mode === 'lane') walk(dt, controls)
    else if (mode === 'approach') {
      const u = Math.min(1, age / seconds)
      pose = approach(from, focus, u)
      prompt('Stop here')
      if (u === 1) arrive()
    } else if (mode === 'jelly') {
      if (age > 2.27)
        prompt(
          stops[atCarp ? 2 : 1].name,
          '“The banquet! I’ve overslept.”',
          'Keep exploring',
          'jelly',
        )
    } else if (mode === 'carp') {
      if (age > 3.2)
        prompt(
          'Meet the orchestra',
          '“Only eleven? I counted twelve cakes.”',
          'Keep exploring',
          'carp',
        )
    } else if (mode === 'compose') pose = destination('fourSeas')
    else if (mode === 'play') conductView()
    else if (mode === 'audience') {
      pose = audience()
      prompt('Follow the king', '“We saved a seat for the moon.”', 'Play again', 'king')
    } else if (mode === 'ride') {
      pose = flight(Math.min(journey, age))
      if (age > journey) change('table')
    } else if (mode === 'table') {
      pose = flight(journey)
      prompt('Offer the reflection', '“Did you bring her from the bridge?”', '', 'king')
    } else if (mode === 'gift') {
      pose = flight(journey)
      const zoom = smoothstep(age, 1.3, 5)
      pose.z -= zoom * (1.32 - 0.94 * narrow())
      pose.pitch -= 0.085 * zoom
      if (age > 3.156)
        prompt(age >= 4.9 ? 'Back through the mirror' : '', 'The rabbit brought her own cup.')
    } else if (mode === 'surface') {
      uniforms.blink.value = smoothstep(age, 0, 0.86)
      if (age > 0.9) return leave()
    }
    frame(pose)
    if (mode === 'dive' && age < 3.12) return
    const ride = mode === 'ride' ? age : ['table', 'gift', 'surface'].includes(mode) ? journey : -1
    const play =
      mode === 'play'
        ? age
        : mode === 'audience'
          ? finaleLength + age
          : ride >= 0
            ? finaleLength + 4
            : -1
    const gift = mode === 'gift' ? age : mode === 'surface' ? 9 : -1
    const beat = play >= 0 ? Math.min(play, finaleLength) / beatLength : t / 0.8
    const ages = [t - hits[0], t - hits[1]]
    if (play >= 0) {
      ages.fill(100)
      for (const { at, kind } of score.strokes) {
        if (at > play) break
        ages[kind] = play - at
      }
    }
    let guiding = false
    if (atShell && mode !== 'jelly' && t - openAt > 1.44) {
      const showing = play >= 0 || mode === 'compose'
      const k = 1 - Math.exp(-4.3 * dt)
      const s = mode === 'carp' ? -1 : 1
      const side = narrow() > 0.5 ? 0.803 : 1.129
      const offset = showing
        ? new T.Vector3(0, 0.936 + 0.147 * cos(PI * beat), -5.214)
        : new T.Vector3(
            pose.x + side * s * cos(pose.yaw) - sin(pose.yaw) * 3.06,
            1.096,
            pose.z - side * s * sin(pose.yaw) - cos(pose.yaw) * 3.06,
          )
      offset.x = clamp(offset.x, -2.231, 2.231)
      offset.z = clamp(offset.z, -5.214, 15.46)
      guide.lerp(offset, k)
      guiding = true
    } else guide.set(clam[0] + 0.31, clam[1] + 0.915, clam[2])
    venue.animate(t, {
      open: smoothstep(t - openAt, 0, 1.92),
      feed: t - feedAt,
      speaking,
      play,
      ride,
      gift,
      beat,
      ages,
      bubbles: score?.bubbles,
      guide: guiding ? guide : null,
      focus: play >= 0 ? PI : aim(pose.x, pose.z, guide.x, guide.z),
    })
  }
  function look(dx, dy) {
    if (mode !== 'lane') return
    touched = true
    pose.yaw += dx
    pose.pitch = clamp(pose.pitch + dy, -1.196, 1.352)
  }
  return {
    enter,
    leave,
    escape,
    act,
    alternate,
    tap,
    input,
    undo,
    update,
    look,
    pause,
    get active() {
      return mode !== 'home'
    },
    get mode() {
      return mode
    },
  }
}
