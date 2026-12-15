import {
  sin,
  cos,
  PI,
  box,
  orb,
  light,
  rod,
  face,
  plus,
  scale,
  sub,
  tint,
  pick,
  between,
} from './paint.js'
import { deck, walks, floors, rise, posts } from './route.js'

const wood = 0x642e32,
  red = 0x9e3932,
  black = 0x291e2a,
  gilt = 0xd4934e,
  tile = 0x253048,
  pale = 0x838899
export function lantern(x, y, z, s = 1) {
  light(x, y, z, 1.1 * s)
  orb(x, y, z, 0.247 * s, 0.335 * s, 0.247 * s, [1.12, 0.372, 0.081], 1, 14, 10)
  for (let i = -4; i <= 4; i++) {
    const r = 0.247 * s * Math.sqrt(1 - (i * 0.21) ** 2)
    rod(
      [x, y + i * 0.07 * s, z],
      [x, y + (i * 0.07 + 0.009) * s, z],
      r + 0.008,
      0x942e19,
      14,
      r + 0.008,
      1,
    )
  }
  for (const sign of [-1, 1]) {
    rod([x, y + sign * 0.286 * s, z], [x, y + sign * 0.363 * s, z], 0.15 * s, black, 12)
    rod([x, y + sign * 0.315 * s, z], [x, y + sign * 0.333 * s, z], 0.155 * s, gilt, 12)
  }
  rod([x, y - 0.33 * s, z], [x, y - 0.78 * s, z], 0.023 * s, red, 6, 0.055 * s)
  orb(x, y - 0.425 * s, z, 0.055 * s, 0.055 * s, 0.055 * s, gilt)
}
// A lantern gate beyond the bamboo. Leave the chimes and walkable deck clear.
export function marketGate() {
  const x = 18.77,
    z = -13.49
  for (const s of [-1, 1]) {
    box(x + s * 1.37, 2.13, z, 0.168, 3.38, 0.21, red)
    box(x + s * 1.37, 0.83, z, 0.31, 0.49, 0.33, black)
    box(x + s * 1.37, 3.429, z, 0.371, 0.129, 0.294, gilt)
    lantern(x + s * 1.028, 2.864, z + 0.084, 0.785)
    rod([x + s * 1.028, 3.066, z + 0.084], [x + s * 1.028, 3.715, z + 0.084], 0.012, gilt)
    for (let i = 0; i < 4; i++) {
      box(x + s * (0.25 + 0.222 * i), 1.976, z - 0.092, 0.173, 2.5, 0.05, 0x5e2233)
      orb(x + s * (0.25 + 0.222 * i), 2.264, z - 0.046, 0.032, 0.032, 0.032, gilt)
    }
  }
  box(x, 2.027, z - 0.189, 2.576, 2.72, 0.08, [0.94, 0.378, 0.112], 1)
  box(x, 3.687, z, 3.327, 0.19, 0.253, red)
  roof(x, 4.009, z, 2.03, 0.754, 0.768, false)
}
export function lamp(x, z, h = deck) {
  box(x, h + 0.22, z, 0.29, 0.44, 0.29, black)
  box(x, h + 0.42, z, 0.42, 0.06, 0.42, gilt)
  box(x, h + 0.63, z, 0.32, 0.39, 0.32, [1.2, 0.705, 0.265], 1)
  for (let a of [-0.16, 0.16])
    for (let b of [-0.16, 0.16]) box(x + a, h + 0.64, z + b, 0.029, 0.42, 0.029, wood)
  box(x, h + 0.86, z, 0.48, 0.064, 0.48, black)
  rod([x, h + 0.89, z], [x, h + 1.05, z], 0.31, tile, 4, 0.045)
  light(x, h + 0.65, z, 1.06)
  posts.push([x, z, 0.39])
}

function roof(x, y, z, w, d, h, detail = true) {
  // Hipped tiled courses, with lifted corners and a ridge along the long axis.
  const ridge = Math.max(0.045, w - d)
  for (let side = 0; side < 4; side++) {
    const front = side % 2 === 0,
      sign = side < 2 ? 1 : -1
    function point(u, t) {
      const curl = Math.pow(Math.abs(u), 3) * Math.pow(t, 2)
      const height = y + h * ((1 - t) ** 2 * 0.52 + (1 - t) * 0.48 + 0.3 * curl)
      return front
        ? [x + u * (ridge + (w - ridge) * t), height, z + sign * d * t]
        : [x + sign * (ridge + (w - ridge) * t), height, z + u * d * t]
    }
    const count = Math.ceil((front ? w : d) * (detail ? 11 : 3))
    for (let i = 0; i < count; i++) {
      const a = (2 * i) / count - 1,
        b = (2 * (i + 1)) / count - 1
      const c = tint(tile, between(0.83, 1.13))
      for (let j = 0; j < 6; j++) {
        const t = j / 6,
          v = (j + 1) / 6
        face(point(a, t), point(b, t), point(b, v), point(a, v), c)
        if (detail) rod(point(a, t), point(a, v), 0.033, 0x45526a, 4, 0.046)
        if (i === 0) rod(point(a, t), point(a, v), 0.1, 0x526074, 7, 0.11)
      }
      const p = point(a, 1),
        q = point(b, 1)
      rod(p, q, 0.105, black)
      rod(plus(p, [0, -0.109, 0]), plus(q, [0, -0.109, 0]), 0.045, gilt)
      if (detail) {
        rod(plus(p, [0, -0.17, 0]), plus(point(a, 0.79), [0, -0.31, 0]), 0.066, wood, 5)
        orb(...plus(p, [0, -0.017, 0]), 0.049, 0.049, 0.049, gilt, 0, 5, 3)
      }
    }
    const a = point(-1, 1),
      b = plus(a, scale(sub(a, point(-1, 0.91)), 0.71))
    b[1] += 0.22
    rod(a, b, 0.12, 0x394055, 7, 0.038)
    rod(b, plus(b, [0, 0.21, 0]), 0.047, gilt, 6, 0.012)
  }
  box(x, y + h, z, ridge * 2 + 0.3, 0.19, 0.21, black)
  for (const s of [-1, 1]) {
    rod([x + s * ridge, y + h, z], [x + s * (ridge + 0.39), y + h + 0.25, z], 0.11, tile, 7, 0.05)
    orb(x + s * ridge, y + h + 0.19, z, 0.11, 0.16, 0.11, gilt)
  }
  if (ridge < 0.1) {
    rod([x, y + h, z], [x, y + h + 0.86, z], 0.19, gilt, 8, 0.013)
    orb(x, y + h + 0.43, z, 0.14, 0.18, 0.14, gilt)
  }
}
function column(x, z, y, h, r = 0.145) {
  rod([x, y, z], [x, y + h, z], r, red, 10, r * 0.86)
  for (let offset of [0.15, h - 0.22]) {
    rod([x, y + offset - 0.07, z], [x, y + offset + 0.07, z], r * 1.27, black, 10)
    rod([x, y + offset, z], [x, y + offset + 0.035, z], r * 1.3, gilt, 10)
  }
  box(x, y + h - 0.33, z, 0.57, 0.18, 0.57, wood)
  box(x, y + h - 0.16, z, 0.86, 0.15, 0.86, 0x276260)
  if (y < 2) posts.push([x, z, r + 0.23])
}
function screen(x, y, z, w, h, angle = 0) {
  const part = (u, v, a, b, c, k = 0) =>
    box(x + cos(angle) * u, y + v, z + sin(angle) * u, a, b, 0.078, c, k, angle)
  part(0, h / 2, w, h, [0.99, 0.515, 0.233], 1)
  const n = Math.ceil(w / 0.31)
  for (let i = 0; i <= n; i++) {
    const u = w * (i / n - 0.5)
    box(
      x + cos(angle) * u,
      y + h / 2,
      z + sin(angle) * u,
      i % 4 === 0 ? 0.082 : 0.027,
      h,
      0.123,
      wood,
      0,
      angle,
    )
  }
  for (const f of [0.06, 0.14, 0.26, 0.74, 0.86, 0.94])
    box(x, y + h * f, z, w, 0.042, 0.132, wood, 0, angle)
  for (let j of [-1, 1]) box(x, y + h * (0.5 + 0.5 * j), z, w, 0.145, 0.21, black, 0, angle)
}
function hall(x, z, w, d, upper = false) {
  let y = deck
  const h = 3.44
  for (let j = 0; j < 2; j++) {
    const a = j ? w * 0.68 : w,
      b = j ? d * 0.69 : d
    for (let sign of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        if (i || j) column(x + i * a, z + sign * b, y, h)
        if (i !== 0) {
          lantern(x + i * a * 0.78, y + h - 0.81, z + sign * (b + 0.36), 0.95)
          rod(
            [x + i * a * 0.78, y + h - 0.51, z + sign * (b + 0.36)],
            [x + i * a * 0.78, y + h, z + sign * (b + 0.36)],
            0.017,
            black,
          )
        }
      }
      box(x, y + h - 0.12, z + sign * b, a * 2 + 1.1, 0.31, 0.27, wood)
      box(x + sign * a, y + h - 0.12, z, 0.27, 0.31, b * 2 + 1.1, wood)
      for (let dy of [-0.28, 0.04]) {
        box(x, y + h + dy, z + sign * b, a * 2 + 1, 0.035, 0.29, gilt)
        box(x + sign * a, y + h + dy, z, 0.29, 0.035, b * 2 + 1, gilt)
      }
      if (j) screen(x, y, z + sign * b, a * 2, h - 0.25)
      if (j) screen(x + sign * a, y, z, b * 2, h - 0.25, PI / 2)
    }
    box(x, y + h + 0.023, z, 2 * a + 0.9, 0.14, 2 * b + 0.9, black)
    if (!j && upper) {
      screen(x - 1.93, y, z, 3.85, h - 0.31, PI / 2)
      posts.push([x - 1.93, z, 1.02], [x - 1.93, z - 1.52, 0.55], [x - 1.93, z + 1.52, 0.55])
      box(x, y + 2.8, z + b + 0.16, 1.89, 0.53, 0.11, black)
      for (const t of [-0.235, 0.235]) box(x, y + 2.8 + t, z + b + 0.23, 1.82, 0.027, 0.027, gilt)
    }
    roof(x, y + h, z, a + 1.21, b + 1.21, j ? 2.12 : 1.68)
    if (!upper) break
    y += h + 1.07
  }
}

function bridge([[x, z], [u, v], width, h], index) {
  const l = Math.hypot(u - x, v - z),
    angle = Math.atan2(v - z, u - x)
  // Miter both edges and the handrails where adjacent walks turn.
  const bearing = ([[a, b], [c, d]]) => Math.atan2(d - b, c - a)
  const start = [1, 2, 3, 6, 8, 10].includes(index)
    ? Math.tan((angle - bearing(walks[index - 1])) / 2)
    : 0
  const end = [0, 1, 2, 5, 7, 9].includes(index) ? Math.tan((angle - bearing(walks[index + 1])) / 2) : 0
  const at = (t, s, offset = 0) => {
    const along = t * l + s * (start * (1 - t) + end * t)
    return [
      x + cos(angle) * along - sin(angle) * s,
      deck + rise(t, h) + offset,
      z + sin(angle) * along + cos(angle) * s,
    ]
  }
  const paving = index >= 7
  const n = Math.ceil(l / (h ? 0.275 : 0.41))
  for (let i = 0; i < n; i++) {
    const t = i / n,
      b = (i + 1) / n
    for (let j = 0; j < 4; j++) {
      const s = width * (j / 4 - 0.5),
        r = s + width / 4
      const ink = tint(h || paving ? pale : 0x6e5250, between(0.78, 1.08))
      face(at(t, s), at(b, s), at(b, r), at(t, r), ink)
      face(at(t, s, 0.004), at(t + 0.0014, s, 0.004), at(t + 0.0014, r, 0.004), at(t, r, 0.004), black)
    }
    for (let s of [-width / 2, width / 2]) {
      face(
        at(t, s),
        at(b, s),
        at(b, s, h ? -0.52 : -0.28),
        at(t, s, h ? -0.52 : -0.28),
        h ? pale : wood,
      )
      if (h) rod(at(t, s, -0.47), at(b, s, -0.47), 0.105, 0xb8b3aa)
    }
  }
  if (paving) return
  const m = Math.ceil(l / 1.67)
  for (let s of [-width / 2 + 0.1, width / 2 - 0.1]) {
    for (let i = 0; i <= m; i++) {
      if (index === 3 && i > m - 2) continue
      const t = i / m,
        b = (i + 1) / m
      const [a, y, c] = at(t, s)
      if ((!h || i === 0 || i === m) && !(i === 0 && start))
        box(a, y / 2 - 0.1, c, 0.205, y + 0.2, 0.205, h ? pale : black)
      if (((i === 1 || i === m - 1) && h) || (!h && i === Math.floor(m / 2) && index === 2)) {
        lamp(a, c, y)
      } else if (!(i === 0 && start)) {
        box(a, y + 0.401, c, 0.145, 0.8, 0.145, h ? pale : wood)
        box(a, y + 0.81, c, 0.18, 0.08, 0.18, h ? 0xd1c6b6 : gilt)
        if (h) orb(a, y + 0.93, c, 0.11, 0.13, 0.11, pale)
      }
      if (i === m || (index === 3 && i === m - 2)) continue
      for (let height of [0.18, 0.64]) {
        rod(at(t, s, height), at(b, s, height), h ? 0.085 : 0.053, h ? 0xb6b4ac : red, 6)
      }
      if (h)
        for (let j = 1; j <= 4; j++) {
          const f = t + ((b - t) * j) / 5
          rod(at(f, s, 0.14), at(f, s, 0.66), 0.049, pale)
        }
    }
  }
}

function terrace([x, z, w, d], i) {
  const stone = i >= 2 && i !== 3
  box(x, 0.22, z, w * 2, 1.05, d * 2, stone ? 0x455059 : wood)
  for (let j = 0; j < Math.round(4 * w); j++)
    for (let l = 0; l < Math.round(d * 2); l++) {
      box(
        x - w + ((j + 0.5) * 2 * w) / Math.round(w * 4),
        0.752,
        z - d + ((l + 0.5) * 2 * d) / Math.round(d * 2),
        (2 * w) / Math.round(w * 4) - 0.008,
        0.056,
        (2 * d) / Math.round(d * 2) - 0.008,
        tint(stone ? pale : 0x775b56, between(0.79, 1.1)),
      )
    }
  for (let s of [-1, 1]) {
    box(x, 0.63, z + s * d, w * 2 + 0.24, 0.15, 0.18, black)
    box(x + s * w, 0.63, z, 0.18, 0.15, d * 2, black)
  }
}

function moonGate() {
  const x = 11.6,
    z = -6,
    y = deck + 1.5
  for (let side of [-1, 1]) {
    for (let i = 0; i < 32; i++) {
      let a = (i * PI) / 32,
        b = ((i + 1) * PI) / 32
      const p = (t) => [x, y + 1.68 * cos(t), z + side * 1.68 * sin(t)]
      const edge = (t) => [x, y + 1.68 * cos(t), z + side * 3.6]
      face(p(a), p(b), edge(b), edge(a), 0xbac1c3)
      rod(p(a), p(b), 0.115, tile, 8)
    }
    posts.push([x, z + side * 2.52, 1.34], [x, z + side * 1.5, 0.52])
    lantern(x - 0.44, y + 0.68, z + side * 2.21)
    rod([x - 0.44, y + 0.98, z + side * 2.21], [x - 0.44, y + 1.99, z + side * 2.21], 0.02, black)
  }
  box(x, y + 1.83, z, 0.29, 0.31, 7.2, 0x88949e)
  for (let j = -25; j <= 25; j++) {
    const t = j / 25,
      a = [x, y + 2.48 + t * t * 0.29, z + t * 3.87]
    for (let s of [-1, 1]) rod(a, plus(a, [s * 0.71, -0.41, 0]), 0.103, tile, 7)
  }
  box(x, y + 2.5, z, 0.2, 0.15, 7.6, black)
}
export function architecture() {
  floors.forEach(terrace)
  walks.forEach(bridge)
  hall(-10, -5, 3.48, 3.03, true)
  hall(14, 8, 2.27, 2.27)
  moonGate()
  for (let x of [-3.7, 3.7]) {
    for (let z of [13.2, 18.6]) column(x, z, deck, 4.37, 0.19)
    box(x, 5, 16, 0.35, 0.38, 6.6, wood)
    lantern(x * 0.75, 3.69, 13.05, 1.33)
    rod([x * 0.75, 4.13, 13.05], [x * 0.75, 5, 13.05], 0.034, black)
  }
  // Things left behind at the three stops.
  orb(-18, 0.78, -16.4, 1.1, 0.37, 0.86, 0x463034, 0, 16, 8, 0.13)
  posts.push([-18, -16.4, 1.18])
  for (let j = 0; j < 290; j++) {
    const a = between(0, 6.28),
      r = between(0, 1)
    orb(
      -18 + cos(a) * r,
      1.174 - 0.28 * r * r,
      -16.4 + sin(a) * r * 0.8,
      0.057,
      0.024,
      0.046,
      pick([0xffb0bb, 0xe87b95, 0xaf3a61]),
      0,
      4,
      2,
    )
  }
  lamp(-18.5, -15.3)
  lamp(-18.5, -17.6)
  for (let s of [-1, 1]) rod([19 + s * 1.53, 0.78, -11.6], [19 + s * 1.53, 4, -11.6], 0.081, 0x225555)
  rod([17, 3.9, -11.6], [21, 3.9, -11.6], 0.086, 0x265454)
  for (let j = -4; j <= 4; j++) {
    const x = 19 + j * 0.32,
      h = between(2.39, 3.35)
    // Even material IDs retain the baked light on each playable tube.
    const kind = 4 + 2 * (j + 4)
    rod([x, 3.9, -11.6], [x, h, -11.6], 0.009, gilt, 6, 0.009, kind)
    rod([x, h, -11.6], [x, h + 0.45, -11.6], 0.067, gilt, 8, 0.067, kind)
    for (const y of [h + 0.04, h + 0.38])
      rod([x, y, -11.6], [x, y + 0.015, -11.6], 0.07, black, 8, 0.07, kind)
    box(x, h - 0.26, -11.6, 0.097, 0.44, 0.015, j % 2 ? red : 0xe7b887, kind)
  }
  lamp(20.68, -11.42)
  box(15.3, 1.36, 8, 1.1, 0.11, 2.21, black)
  for (let side of [-1, 1]) {
    box(15.3 + side * 0.526, 1.418, 8, 0.012, 0.005, 2.18, gilt)
    box(15.3, 1.418, 8 + side * 1.068, 1.06, 0.005, 0.012, gilt)
  }
  posts.push([15.3, 8, 0.96], [15.3, 8.8, 0.74], [15.3, 7.2, 0.74])
  for (let s of [-1, 1]) {
    box(15.3, 1.05, 8 + s * 0.9, 0.81, 0.6, 0.1, wood)
    const z = 8 + s * 0.63
    orb(15.3, 1.428, z, 0.169, 0.018, 0.169, 0xa3bfc8, 0, 22, 5)
    rod([15.3, 1.43, z], [15.3, 1.56, z], 0.064, 0xe1e6e8, 18, 0.106)
    rod([15.3, 1.552, z], [15.3, 1.56, z], 0.106, gilt, 18, 0.106)
    orb(15.3, 1.54, z, 0.098, 0.008, 0.098, 0x8a482b, 0, 18, 5)
  }
  orb(15.3, 1.57, 8, 0.2, 0.18, 0.18, 0x779997, 0, 26, 16)
  for (let i = 0; i < 14; i++) {
    const handle = (t) => [15.3, 1.579 + 0.123 * cos(t), 8.173 + 0.124 * sin(t)]
    rod(handle((i * PI) / 14), handle(((i + 1) * PI) / 14), 0.022, 0x85a69e)
  }
  orb(15.3, 1.8, 8, 0.033, 0.042, 0.033, gilt)
  rod([15.3, 1.68, 8], [15.3, 1.695, 8], 0.165, gilt, 24, 0.151)
  orb(15.3, 1.75, 8, 0.105, 0.036, 0.105, gilt)
  rod([15.3, 1.56, 8], [15.3, 1.73, 7.67], 0.094, 0x779997, 9, 0.045)
  box(0, 5, 13.2, 8.54, 0.38, 0.38, wood)
  roof(0, 5.16, 16, 4.92, 3.96, 2.35)
  screen(0, deck, 18.8, 7.4, 4)
  for (let x of [-2.25, 2.25]) lamp(x, 12.66)
  for (let [x, z] of [
    [-13, -5],
    [-7.3, -8],
    [-9.5, -12],
    [-16, -13.5],
    [16, 4],
    [11, -3],
    [17, -11],
    [13, 10.8],
  ])
    lamp(x, z)
  for (let [x, z, count] of [
    [-32, -32, 3],
    [22, -41, 5],
    [5, -54, 2],
    [-41, 26, 4],
    [38, 16, 2],
    [7, 44, 3],
  ]) {
    for (let j = 0; j < count; j++) {
      let w = 3.3 - j * 0.38,
        y = 1 + j * 3.95
      box(x, y + 1.8, z, w * 2, 4.2, w * 2, wood)
      for (let s of [-1, 1])
        for (let i = -2; i <= 2; i++) {
          box(x + i * w * 0.36, y + 2, z + s * w, 0.52, 1.6, 0.12, 0xffb159, 1)
          box(x + s * w, y + 2, z + i * w * 0.36, 0.12, 1.6, 0.52, 0xffb159, 1)
        }
      roof(x, y + 3.6, z, w + 1.4, w + 1.4, 2.35, false)
    }
  }
}
