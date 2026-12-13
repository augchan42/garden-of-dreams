// Walk around the lake and return to the starting view. Optional pauses
// name a landmark and the direction to face there.
export const itinerary = [
  [0, 13],
  [0, 9],
  [-6, 6],
  [-6, 0],
  [-9.6, -3.8],
  [-10, -6.4],
  [-10, -8.9],
  [-11, -13],
  [-16.18, -15.68, 'flowers', -18, -16.4],
  [-11, -13],
  [-10, -8.9],
  [-9.8, -6],
  [-6, -6],
  [1.5, -6, 'bridge', 1, 12],
  [9, -6],
  [13, -6],
  [18.9, -10, 'bamboo', 19, -11.6],
  [13.5, -6],
  [15, 2],
  [14, 7.9, 'tea', 15.3, 8],
  [11, 9.02],
  [9, 12],
  [3, 16],
  [0, 16.98, 'home', 0, 0],
]
export function aim(x, z, targetX, targetZ) {
  return Math.atan2(x - targetX, z - targetZ)
}
export function turn(current, target, fraction) {
  const d = target - current
  return current + Math.atan2(Math.sin(d), Math.cos(d)) * fraction
}
