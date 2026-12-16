import { turn } from '../tour.js'

const { hypot, sin, cos, atan2, atan, tan, PI } = Math
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))

// Movement and encounters use the original eye pose. Only drawing, reflections
// and picking an on-screen stall need these coordinates.
export function walkingView(eye, floor, market, height) {
  const {
    position: { x, z },
    rotation: { x: pitch, y: yaw },
    aspect,
    fov,
  } = eye
  const portrait = aspect < 0.87
  const distance = portrait ? 3.77 : 4.78
  const side = portrait ? 0.1 : 0.33
  const tilt = clamp(pitch * 0.7 - 0.105, -0.525, 0.21)
  const back = distance * cos(tilt)
  const right = cos(yaw),
    forward = sin(yaw)
  let cx = x + back * forward + side * right
  let cz = z + back * right - side * forward
  // Keep the lens in the market lane. Use the eye view when a stall
  // leaves too little room behind the traveler for a clear view.
  if (market) {
    cx = clamp(cx, -1.96, 1.96)
    cz = clamp(cz, -8.84, 16.4)
  }
  const gap = hypot(cx - x, cz - z)
  if (market && gap < 2.23) return null
  const lift = clamp((portrait ? 1.8 : 1.89) - sin(tilt) * distance, 1.2, 3.15)
  const target = clamp(lift + tan(tilt) * gap, 0.85, 2.4)
  // Leave room for the bottom action button even on short landscape screens.
  const footLimit = height < 510 ? 0.43 : 0.605
  const highest = atan2(-lift, gap) + atan(footLimit * tan((PI * fov) / 360))
  return {
    x: cx,
    y: floor + lift,
    z: cz,
    pitch: Math.min(atan2(target - lift, gap), highest),
    yaw: market ? atan2(cx - x - side * right, cz - z + side * forward) : yaw,
    gap,
  }
}

// Pausing a walk lets the player orbit a stationary character. During a
// guided pause both the camera and the traveler turn toward the landmark.
export function gait(previous, eye, guided, dt) {
  const {
    position: { x, z },
    rotation: { y: yaw },
  } = eye
  if (!previous) return { x, z, facing: yaw, amount: 0 }
  const dx = x - previous.x,
    dz = z - previous.z
  const moved = hypot(dx, dz)
  const walking = moved > 0.0002
  const facing = walking ? atan2(-dx, -dz) : guided ? yaw : previous.facing
  const amount = Math.min(1, moved / Math.max(0.0001, dt * 1.76))
  return {
    x,
    z,
    facing: turn(previous.facing, facing, 1 - Math.exp(-dt * (walking ? 14 : 3))),
    amount:
      amount + (previous.amount - amount) * Math.exp(-dt * (amount > previous.amount ? 16 : 11)),
  }
}
