import * as T from 'three'
import { camera, uniforms } from './render.js'
import { turn } from './tour.js'
import { strike, quietChimes } from './audio.js'

export let playing = false
let enter = -1,
  leave = -1
const pointers = new Map()
export function toggleChimes(time) {
  playing = !playing
  document.body.classList.toggle('chiming', playing)
  if (playing) {
    enter = time
    leave = -1
  } else {
    leave = time
    pointers.clear()
    quietChimes()
  }
}

// Skip the camera glide back to the bamboo when leaving for the menu.
export function leaveChimes() {
  if (playing) toggleChimes(0)
  enter = -1
}

// Back up enough to reach all nine tubes on a narrow screen.
const seat = new T.Vector3()
const width = () => Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
const distance = () => Math.max(2.67, 1.55 / width())
export function frameChimes(time) {
  if (enter < 0) return
  const weight =
    T.MathUtils.smoothstep(time - enter, 0, 0.72) *
    (playing ? 1 : 1 - T.MathUtils.smoothstep(time - leave, 0, 0.67))
  if (!playing && !weight) enter = -1
  camera.position.lerp(seat.set(19, 2.53, -11.6 + distance()), weight)
  camera.rotation.y = turn(camera.rotation.y, 0, weight)
  camera.rotation.x *= 1 - weight
}

export function ring(index) {
  uniforms.strikes.value[index] = uniforms.time.value
  strike(index)
}
export function sweep(e) {
  const x = ((e.clientX / innerWidth) * 2 - 1) * width() * distance()
  const key = Math.round(x / 0.32) + 4
  if (key < 0 || key > 8 || key === pointers.get(e.pointerId)) return
  pointers.set(e.pointerId, key)
  ring(key)
}
export function lift(id) {
  pointers.delete(id)
}
