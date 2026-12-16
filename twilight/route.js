// The floor and collision model share these segments. Coordinates are metres.
const moonBridge = [[-6, -6], [9, -6], 3.1, 2.3]
export const walks = [
  [[0, 13], [0, 9], 2.4],
  [[0, 9], [-6, 6], 2.4],
  [[-6, 6], [-6, 0], 2.4],
  [[-6, 0], [-10, -4], 2.4],
  moonBridge,
  [[11.1, 9.08], [9, 12], 2.6],
  [[9, 12], [3, 16], 2.6],
  [[-10, -8], [-11, -13], 3],
  [[-11, -13], [-17, -16], 3],
  [[13, -6], [15, 2], 3.3],
  [[15, 2], [14, 8], 3.3],
  [[13, -6], [19, -10], 3],
]
// x,z, half width, half depth
export const floors = [
  [0, 16, 4.5, 3.5],
  [-10, -5, 4.5, 4],
  [13, -6, 4.3, 3.4],
  [14, 8, 3.3, 3.3],
  [-17, -16, 3, 3],
  [19, -10, 3, 3],
]
export const deck = 0.78
export const rise = (t, h = 0) => 4 * t * (1 - t) * h
// Slope along the bridge's east-west axis, from the same parabola as ground().
export function bridgeIncline(x, z) {
  const [[west, center], [east], width, h] = moonBridge
  if (Math.abs(z - center) > width / 2 || x <= west || x >= east) return 0
  const span = east - west
  return Math.atan((4 * h * (1 - (2 * (x - west)) / span)) / span)
}
export const posts = []
export function ground(x, z) {
  if (posts.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < r * r)) return null
  for (const [[a, b], [c, d], width, h] of walks) {
    const dx = c - a,
      dz = d - b
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    if (Math.hypot(x - a - t * dx, z - b - t * dz) < width / 2 - 0.22) return deck + rise(t, h)
  }
  return floors.some(([a, b, w, d]) => Math.abs(x - a) < w - 0.22 && Math.abs(z - b) < d - 0.22)
    ? deck
    : null
}

export function step(x, z, dx, dz) {
  if (ground(x + dx, z + dz) != null) return [x + dx, z + dz]
  // Slide along angled rails instead of sticking to them.
  for (let i = 1; i <= 5; i++)
    for (let sign of [-1, 1]) {
      let c = Math.cos(i * 0.28),
        s = sign * Math.sin(i * 0.28)
      const a = x + (dx * c - dz * s) * c,
        b = z + (dz * c + dx * s) * c
      if (ground(a, b) != null) return [a, b]
    }
  return [x, z]
}
