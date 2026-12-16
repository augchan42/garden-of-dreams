import * as view from './render.js'
import { camera, render } from './render.js'
import { architecture, marketGate } from './architecture.js'
import { garden } from './garden.js'
import { finish } from './paint.js'
import { ground, step } from './route.js'
import { itinerary, turn, aim } from './tour.js'
import { changeMusic, foot, sound, updateCaptions } from './audio.js'
import { dream, endWalk, interact } from './dream.js'
import { playing, ring, sweep, lift } from './chimes.js'
import { occupied, reading, marketChoices } from './secrets.js'
import { voyage } from './voyage.js'
import { visit } from './market/visit.js'
import { palace } from './palace/visit.js'
import { travelers } from './travelers/index.js'

architecture()
garden()
marketGate()
finish(view)
const update = dream()
const trip = voyage()
const market = visit(marketChoices)
const court = palace()
const walker = travelers(toggle)
const reflection = document.querySelector('#reflection')
function excursion() {
  return court.active ? court : market.active ? market : null
}
const gate = document.querySelector('#gate')
const canvas = document.querySelector('canvas')
const stick = document.querySelector('#stick')
const tour = document.querySelector('#tour')
const keys = new Set()
const pavilion = { x: 0, z: 16.98, yaw: 0, pitch: 0.04 }
let { x, z, yaw, pitch } = pavilion
let dx = 0,
  dz = 0,
  stride = 0
let look,
  move,
  joyX = 0,
  joyZ = 0,
  following = false,
  autoSail = false,
  index = 0,
  pause = 0
let clock = 0,
  previous = 0,
  pausedAt = null
const clamp = (a, b, c) => Math.max(a, Math.min(b, c))
const blend = (dt, rate) => 1 - Math.exp(-rate * dt)
function begin() {
  document.body.classList.add('playing')
  sound()
}
function guide(on) {
  if (following && !on) pausedAt = [x, z]
  following = on
  tour.textContent = on
    ? autoSail
      ? 'To the gourd　Ⅱ'
      : 'Pause walk　Ⅱ'
    : index
      ? 'Resume walk　→'
      : 'Follow the path　→'
}
function toggle() {
  const away = excursion()
  if (away) {
    clearInput()
    return away.leave()
  }
  begin()
  if (trip.away) return trip.sailBack()
  if (!following && (!pausedAt || Math.hypot(x - pausedAt[0], z - pausedAt[1]) > 0.08)) {
    // Enter the circuit at the closest point, including on the return leg.
    let best = Infinity
    for (let i = 0; i < itinerary.length; i++) {
      const [a, b] = itinerary[(i + itinerary.length - 1) % itinerary.length]
      const [c, d] = itinerary[i],
        u = c - a,
        v = d - b
      const t = clamp(0, ((x - a) * u + (z - b) * v) / (u * u + v * v), 1)
      const dist = Math.hypot(x - a - t * u, z - b - t * v)
      if (dist >= best - 0.03) continue
      const steps = Math.ceil(Math.hypot(c - x, d - z) / 0.09)
      let clear = true
      for (let j = 1; j <= steps; j++) {
        if (ground(x + ((c - x) * j) / steps, z + ((d - z) * j) / steps) === null) {
          clear = false
          break
        }
      }
      if (clear) {
        best = dist
        index = i
      }
    }
    dx = dz = pause = 0
  }
  guide(!following)
  tour.blur()
}
// Home restarts the route. The book, trades, traveler and sound setting
// belong to the whole visit, so keep those objects alive.
function goHome() {
  if (!document.body.classList.contains('playing')) return
  clearInput()
  const away = excursion()
  if (away) away.leave()
  else changeMusic('garden')
  trip.disembark()
  endWalk()
  ;({ x, z, yaw, pitch } = pavilion)
  dx = dz = stride = index = pause = 0
  autoSail = false
  guide(false)
  pausedAt = null
  document.body.classList.remove('playing')
  // Restore the opening camera even if the next button is pressed before a frame.
  advance(0)
  tour.focus({ preventScroll: true })
}
document.querySelector('#home').onclick = goHome
tour.onclick = toggle
document.querySelector('#sail').onclick = () => {
  begin()
  autoSail = true
  guide(true)
}
function enter(area, bridge = false) {
  if (excursion() || playing || trip.away || occupied()) return
  clearInput()
  dx = dz = 0
  sound()
  area.enter(bridge)
}
gate.onclick = () => enter(market)
reflection.onclick = () => enter(court, true)
document.querySelector('#night').onclick = () => enter(market)
document.querySelector('#dive').onclick = () => enter(court)
function use() {
  const away = excursion()
  if (away) return away.act()
  begin()
  if (!trip.act()) interact()
}
document.querySelector('#action').onclick = use
const movement = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
  if (e.code === 'KeyB') {
    document.querySelector(reading() ? '#close-book' : '#book').click()
    return
  }
  if (e.code === 'KeyM') {
    sound(true)
    return
  }
  if (reading()) return
  if (e.code === 'KeyH') return goHome()
  if (e.code === 'KeyV') return walker.cycle()
  if (e.code === 'KeyN' && !gate.hidden) return enter(market)
  if (e.code === 'KeyP' && !reflection.hidden) return enter(court, true)
  if (court.active) {
    if (e.code === 'Escape') {
      clearInput()
      return court.escape()
    }
    if (e.code === 'Backspace') {
      e.preventDefault()
      return court.undo()
    }
    if (e.code === 'KeyR') return court.alternate()
    if (/^Digit[123]$/.test(e.code)) return court.input(Number(e.code.at(-1)) - 1)
  }
  if (market.active) {
    if (e.code === 'Escape') {
      clearInput()
      return market.escape()
    }
    if (/^Digit[12]$/.test(e.code)) return market.choose(Number(e.code.at(-1)) - 1)
  }
  if (playing) {
    if (/^Digit[1-9]$/.test(e.code)) ring(Number(e.code.at(-1)) - 1)
    if (e.code === 'Escape' || e.code === 'KeyE') interact()
    return
  }
  if (e.code === 'KeyG') {
    toggle()
    return
  }
  if (trip.listening && /^Digit[1-3]$/.test(e.code)) return trip.play(Number(e.code.at(-1)) - 1)
  if (e.code === 'Escape') {
    if (trip.listening) return trip.act(true)
    if (trip.away) return trip.sailBack()
    guide(false)
    return
  }
  if (e.code === 'KeyE') {
    use()
    return
  }
  if (movement.includes(e.code)) {
    e.preventDefault()
    begin()
    if (!trip.away && !excursion()) {
      autoSail = false
      guide(false)
    }
  }
  keys.add(e.code)
})
addEventListener('keyup', (e) => keys.delete(e.code))
function clearInput() {
  keys.clear()
  tapStart = null
  look = move = null
  joyX = joyZ = 0
  stick.hidden = true
}
addEventListener('blur', clearInput)
let tapStart
canvas.onpointerdown = (e) => {
  begin()
  canvas.setPointerCapture(e.pointerId)
  if (playing) return sweep(e)
  if (trip.listening) return trip.tap(e)
  const state = { id: e.pointerId, x: e.clientX, z: e.clientY }
  if (excursion()) tapStart = { ...state }
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.44) {
    if (!trip.away && !excursion()) {
      autoSail = false
      guide(false)
    }
    move = state
    stick.hidden = false
    stick.style.left = move.x - 47 + 'px'
    stick.style.top = move.z - 47 + 'px'
    stick.firstElementChild.style.transform = ''
  } else look = state
}
canvas.onpointerup = (e) => {
  if (tapStart?.id === e.pointerId) excursion()?.tap(e.clientX, e.clientY)
  tapStart = null
}
canvas.onpointermove = (e) => {
  if (
    tapStart?.id === e.pointerId &&
    Math.hypot(tapStart.x - e.clientX, tapStart.z - e.clientY) > 7
  )
    tapStart = null
  if (playing) {
    if (canvas.hasPointerCapture(e.pointerId)) sweep(e)
    return
  }
  if (e.pointerId === look?.id) {
    const rate = e.pointerType === 'mouse' ? 0.004 : 0.006
    const du = (look.x - e.clientX) * rate,
      dv = (look.z - e.clientY) * rate
    if (excursion()) excursion().look(du, dv)
    else if (trip.away) trip.look(du, dv)
    else {
      yaw += du
      pitch = clamp(-1.23, pitch + dv, 1.27)
    }
    look.x = e.clientX
    look.z = e.clientY
  }
  if (e.pointerId === move?.id) {
    const a = e.clientX - move.x,
      b = e.clientY - move.z
    const size = Math.max(40, Math.hypot(a, b))
    joyX = a / size
    joyZ = b / size
    stick.firstElementChild.style.transform = 'translate(' + joyX * 37 + 'px,' + joyZ * 37 + 'px)'
  }
}
canvas.onlostpointercapture = (e) => {
  lift(e.pointerId)
  if (e.pointerId === look?.id) look = null
  if (e.pointerId === move?.id) {
    move = null
    joyX = joyZ = 0
    stick.hidden = true
  }
}

function follow(dt) {
  const [a, b, key, tx, tz] = itinerary[index]
  const dist = Math.hypot(a - x, b - z)
  const [u, v] = itinerary[(index + 1) % itinerary.length]
  const near = clamp(0, 1 - dist / 2.9, 1)
  const face =
    key && dist < 1.35
      ? aim(x, z, tx, tz)
      : aim(x, z, a + (u - a) * near * 0.37, b + (v - b) * near * 0.37)
  if (!look) {
    yaw = turn(yaw, face, blend(dt, 2.8))
    const target =
      key === 'flowers' && dist < 3
        ? -0.42
        : key === 'tea' && dist < 2
          ? -0.36
          : key === 'home'
            ? 0.04
            : -0.046
    pitch += (target - pitch) * blend(dt, 2.4)
  }
  if (dist < 0.08) {
    if (key) {
      if (!pause) interact(key)
      pause += dt
      if (pause < (key === 'home' ? 3.1 : 5.8)) return
    }
    pause = 0
    index = (index + 1) % itinerary.length
    if (!index) {
      guide(false)
      pausedAt = null
    }
    return
  }
  const speed = keys.has('ShiftLeft') ? 4.6 : 1.91
  const t = Math.min(1, ((dt * speed) / dist) * (key ? 0.46 + 0.54 * (1 - near) : 1))
  const nx = x + (a - x) * t,
    nz = z + (b - z) * t
  if (ground(nx, nz) === null) {
    guide(false)
    pausedAt = null
    return
  }
  x = nx
  z = nz
}
const pressed = (k) => Number(keys.has(k))
function input() {
  const spin = pressed('ArrowLeft') - pressed('ArrowRight')
  const sx = pressed('KeyD') - pressed('KeyA') + joyX
  const sz = pressed('KeyS') - pressed('KeyW') + pressed('ArrowDown') - pressed('ArrowUp') + joyZ
  const fast = keys.has('ShiftLeft') || keys.has('ShiftRight')
  return { spin, sx, sz, fast }
}
function walk(dt, { spin, sx, sz, fast }) {
  yaw += dt * 1.89 * spin
  const speed = (fast ? 4.85 : 2.46) / Math.max(1, Math.hypot(sx, sz))
  dx += ((Math.cos(yaw) * sx + Math.sin(yaw) * sz) * speed - dx) * blend(dt, 10)
  dz += ((-Math.sin(yaw) * sx + Math.cos(yaw) * sz) * speed - dz) * blend(dt, 10)
  ;[x, z] = step(x, z, dx * dt, dz * dt)
}
export function advance(dt) {
  if (reading()) {
    if (court.active) court.pause()
    keys.clear()
    dx = dz = 0
    return { x, z, index, clock, pause, following }
  }
  clock += dt
  updateCaptions(dt)
  const a = x,
    b = z
  const controls = input()
  const away = excursion()
  if (away) {
    away.update(dt, controls)
    walker.update(dt, clock, market.walk)
    return {
      x,
      z,
      index,
      clock,
      pause,
      following,
      [away === market ? 'market' : 'palace']: away.mode,
    }
  }
  if (!occupied() && !playing && !trip.away) {
    if (following) follow(dt)
    else walk(dt, controls)
  }
  const length = Math.hypot(a - x, b - z)
  const last = stride
  stride += length * 4.42
  const bob = Math.min(1, (length / Math.max(0.0001, dt)) * 0.48)
  const floor = ground(x, z) ?? 0.78
  const height = floor + 1.61 + Math.sin(clock * 1.38) * 0.009
  if (Math.floor(last / Math.PI) !== Math.floor(stride / Math.PI))
    foot(Math.cos(stride) * 0.23, floor)
  camera.position.set(x, height + Math.sin(2 * stride) * 0.021 * bob, z)
  camera.rotation.set(
    pitch + Math.sin(clock * 0.57) * 0.002,
    yaw,
    Math.cos(stride) * 0.005 * bob,
    'YXZ',
  )
  if (!trip.away) update(clock, following)
  trip.update(dt, clock, controls, autoSail)
  gate.hidden = trip.away || playing || occupied() || Math.hypot(x - 19, z + 10.9) > 3.03
  reflection.hidden = trip.away || playing || occupied() || Math.hypot(x - 1.5, z + 6) > 2.915
  view.uniforms.portal.value = reflection.hidden ? 0 : 0.791
  if (trip.away) {
    autoSail = false
    dx = dz = 0
  }
  const onPath = document.body.classList.contains('playing') && !trip.away && !playing && !occupied()
  walker.update(dt, clock, onPath ? { scene: view.scene, floor, stride, guided: following } : null)
  return { x, z, index, clock, pause, following }
}
function tick(now) {
  advance(clamp(0, (now - previous) / 1000, 0.075))
  previous = now
  render(clock)
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)
document.querySelector('#loading').style.opacity = 0
