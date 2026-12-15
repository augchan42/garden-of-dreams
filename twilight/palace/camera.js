import * as T from 'three'
import { camera } from '../render.js'
import { swimPoint } from './dragon.js'
import { aim, turn } from '../tour.js'

const { sin, cos, PI, hypot } = Math
const { lerp, smoothstep, clamp } = T.MathUtils
export const narrow = () => clamp((0.94 - camera.aspect) / 0.51, 0, 1)
export const location = (x, y, z, yaw, pitch) => ({ x, y, z, yaw, pitch })
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
export function frame(p) {
  camera.position.set(p.x, p.y, p.z)
  camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
}
export function mix(a, b, k) {
  return location(
    lerp(a.x, b.x, k),
    lerp(a.y, b.y, k),
    lerp(a.z, b.z, k),
    turn(a.yaw, b.yaw, k),
    lerp(a.pitch, b.pitch, k),
  )
}
export const entry = () => location(0, 1.637, 14.63, 0, 0.163)
export function descent(start, bridge, age) {
  const sign = bridge ? -1 : 1
  const u = smoothstep(age, 0, 1.77),
    v = smoothstep(age, 1.62, 3.07)
  // The shortcut looks across the water towards the moon bridge. The
  // player on the actual bridge sees the same reflection from above it.
  const rim = location(
    1.5,
    bridge ? 4.84 : 2.45,
    -1.04 + sign * (bridge ? 3.02 : 4.81),
    bridge ? PI : 0,
    bridge ? -1.046 : -0.43,
  )
  const waterline = location(1.5, 0.123, -1.04 + sign * 0.022, rim.yaw, -1.415)
  if (age < 3.12) {
    const p = mix(mix(start, rim, u), waterline, v)
    if (!bridge) p.y += 1.273 * sin(PI * u)
    const target = -Math.atan2(p.y, Math.abs(p.z + 1.04))
    p.pitch = lerp(p.pitch, target, smoothstep(u, 0, 1))
    return p
  }
  const land = smoothstep(age, 3.12, 7.31)
  return mix(location(0, 7.28, 15.37, 0, -0.105), entry(), land)
}
export const destination = (key) => {
  if (key === 'jelly') return location(-0.22, 1.63, 10.16, 1.289, 0.013)
  if (key === 'carp') return location(-0.31, 1.597, 4.4, -1.275, 0.048)
  const fit = 3.148 / (Math.tan((camera.fov * PI) / 360) * camera.aspect)
  return location(0, 1.543, -6.588 + Math.max(5.084, fit), 0, -0.037)
}
export function approach(start, stop, u) {
  const end = destination(stop)
  const pose = mix(start, end, smoothstep(u, 0, 1))
  const travel = distance(start, end)
  const yaw =
    travel > 1.859
      ? turn(start.yaw, aim(start.x, start.z, end.x, end.z), smoothstep(u, 0, 0.537))
      : start.yaw
  pose.yaw = turn(yaw, end.yaw, smoothstep(u, 0.275, 1))
  pose.y += 0.124 * sin(u * PI)
  return pose
}
export function wander(pose, dt, t, { sx, sz, fast, spin }) {
  const speed = ((fast ? 4.85 : 2.743) * dt) / Math.max(1, hypot(sx, sz))
  pose.yaw += spin * 1.88 * dt
  pose.x = clamp(pose.x + (cos(pose.yaw) * sx + sin(pose.yaw) * sz) * speed, -2.294, 2.294)
  pose.z = clamp(pose.z + (-sin(pose.yaw) * sx + cos(pose.yaw) * sz) * speed, -4.77, 15.77)
  pose.y = 1.632 + 0.024 * sin(t * 1.277)
}
function aimAt(x, y, z, a, b, c) {
  return location(x, y, z, aim(x, z, a, c), Math.atan2(b - y, hypot(a - x, c - z)))
}
export function audience() {
  return location(0, 2.648, 5.407 + narrow() * 2.481, 0, 0.309)
}
export function performanceView(t) {
  const base = destination('fourSeas')
  const n = narrow(),
    move = sin(PI * smoothstep(t, 0.6, 10.47)) ** 2
  const x = -(1.299 - 0.78 * n) * move * sin(t * 0.623)
  const close = aimAt(
    x,
    1.473,
    base.z - move * (1.184 - n * 0.92),
    -(0.763 - 0.648 * n) * move * sin(t * 0.61),
    1.601,
    -7.211,
  )
  const first = mix(base, close, move)
  const reveal = smoothstep(t, 8.8, 14.673)
  const path = swimPoint(t)
  const sky = aimAt(
    -0.146,
    3.916,
    10.32 + 4.46 * n,
    clamp(path.x * (0.72 + 0.213 * n), -7, 8.2),
    Math.min(11.341, path.y + 0.814),
    path.z,
  )
  const track = mix(first, sky, reveal)
  return mix(track, audience(), smoothstep(t, 18.61, 22.734))
}
export function flight(t) {
  const n = narrow()
  const away = smoothstep(t, 0.44, 11.51)
  const end = smoothstep(t, 15, 22)
  const x = 1.24 * sin(t * 0.516) * sin((PI * t) / 22)
  const z = lerp(audience().z, 21.11 + 4 * n, away) - end * (5.87 + 1.68 * n)
  const y = lerp(2.648, 15.683, smoothstep(t, 1.61, 14.72)) - 4.77 * end
  const u = smoothstep(t, 0, 5.358),
    v = smoothstep(t, 5.9, 11.418),
    w = smoothstep(t, 11.57, 16.885)
  const aimX = (4.75 * u - 10.08 * v + 10.07 * w) * (1 - end)
  const aimY = 5.056 + 7.77 * smoothstep(t, 0.87, 8.126) - 5.61 * smoothstep(t, 11.31, 19.58)
  const aimZ = -2.61 + 9.45 * smoothstep(t, 8, 14.6)
  const path = swimPoint(24, t)
  const track = 0.321 + 0.538 * n
  return mix(
    audience(),
    aimAt(
      x,
      y,
      z,
      lerp(aimX, path.x, track * (1 - end)),
      lerp(aimY, path.y, track * (1 - end)),
      aimZ,
    ),
    smoothstep(t, 0, 1.875),
  )
}
