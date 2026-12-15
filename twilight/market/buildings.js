import * as T from 'three'
import { Paint, group, halos } from './art.js'
import { paper, red, amber } from './lanterns.js'
import { tint } from '../paint.js'

export const lacquer = 0x9b3028,
  black = 0x321c31,
  wood = 0x67312e,
  brass = 0xe59843
const slate = 0x25334e,
  jade = 0x27656a

export function sign(parent, text, x, y, z, w, h, yaw = 0, vertical = true, bright = false) {
  const canvas = document.createElement('canvas')
  canvas.width = vertical ? 192 : 192 * text.length
  canvas.height = vertical ? 192 * text.length : 192
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = bright ? '#ffcb78' : '#401528'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = bright ? '#943422' : '#fdac5b'
  for (const m of [5, 12]) {
    ctx.lineWidth = m === 5 ? 5 : 2
    ctx.strokeRect(m, m, canvas.width - 2 * m, canvas.height - 2 * m)
  }
  ctx.fillStyle = bright ? '#6c201e' : '#ffe0a0'
  ctx.font = '134px "Kaiti TC","STKaiti","KaiTi","Songti TC",serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [i, c] of [...text].entries())
    ctx.fillText(c, 96 + (vertical ? 0 : i * 192), 101 + (vertical ? i * 192 : 0))
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  const plaque = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  )
  plaque.position.set(x, y, z)
  plaque.rotation.y = yaw
  parent.add(plaque)
}

export function roof(p, x, y, z, w, d, high, detail = true) {
  // Build the four slopes from a short ridge down to flared eaves.
  for (const s of [-1, 1]) {
    const edge = (u, v) => [
      x + u * w * (0.59 + 0.41 * v),
      y + high * (1 - v) ** 2 + 0.44 * high * u ** 6 * v,
      z + s * d * v,
    ]
    const side = (u, v) => [
      x + s * w * (0.59 + 0.41 * v),
      y + high * (1 - v) ** 2 + 0.44 * high * u ** 6 * v,
      z + d * u * v,
    ]
    for (const slope of [edge, side]) {
      const n = detail ? 18 : 8
      const count = detail ? 6 : 3
      for (let i = 0; i < n; i++) {
        const u = (i * 2) / n - 1,
          b = ((i + 1) * 2) / n - 1
        for (let j = 0; j < count; j++) {
          const v = j / count,
            f = (j + 1) / count
          p.face(slope(u, v), slope(b, v), slope(b, f), slope(u, f), tint(slate, i % 2 ? 1.14 : 0.95))
        }
        const low = (u) => {
          const [a, y, c] = slope(u, 1)
          return [a, y - 0.135, c]
        }
        p.face(slope(u, 1), slope(b, 1), low(b), low(u), jade)
        if (detail) {
          const path = []
          for (let j = 0; j <= count; j++) path.push(slope(u, j / count))
          p.stroke(path, 0.037, i ? 0x384962 : brass, 5)
        }
        p.stroke([low(u), low(b)], 0.035, detail ? brass : wood, 4)
      }
    }
    for (const a of [-1, 1]) {
      p.stroke(
        [
          edge(a, 0.6),
          edge(a, 1),
          [x + a * (w + 0.156), y + 0.54 * high, z + s * (d + 0.15)],
          [x + a * (w + 0.25), y + 0.71 * high, z + s * (d + 0.2), 0.01],
        ],
        0.075,
        detail ? 0xd88a47 : slate,
        6,
      )
    }
  }
  p.stroke(
    [
      [x - w * 0.667, y + high + 0.31, z, 0.029],
      [x - w * 0.59, y + high, z],
      [x + w * 0.59, y + high, z],
      [x + w * 0.667, y + high + 0.31, z, 0.029],
    ],
    0.117,
    0x415577,
    7,
  )
  p.box([x, y - 0.22, z], [w * 1.87, 0.17, d * 1.87], black)
  p.box([x, y - 0.32, z], [w * 1.71, 0.114, d * 1.72], lacquer)
}

export function railing(p, x, y, z, w) {
  p.box([x, y + 0.62, z], [w, 0.081, 0.096], lacquer)
  p.box([x, y + 0.55, z], [w, 0.021, 0.092], brass)
  p.box([x, y + 0.126, z], [w, 0.075, 0.073], lacquer)
  const n = Math.ceil(w / 0.29)
  for (let i = 0; i <= n; i++)
    p.box([x - w / 2 + (w * i) / n, y + 0.343, z], [0.049, 0.62, 0.062], i % 3 ? lacquer : wood)
}

// The last row of houses is visible from the tea table.
export function skyline(parent, rand) {
  const p = new Paint()
  for (let i = 0; i < 87; i++) {
    const a = i * 2.4
    const r = 16 + rand() * 36
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r - 4
    if (Math.abs(x) < 11 && z < 22 && z > -30) continue
    const levels = i % 7 === 0 ? 4 : 1 + Math.floor(rand() * 2)
    const w = 2.3 + rand() * 2.7
    for (let f = 0; f < levels; f++) {
      const y = 4.61 + 3.13 * f + rand() * 0.77
      const span = w * (1 - 0.122 * f)
      p.box([x, y - 2.72, z], [span * 1.63, 5.05, span * 1.4], 0x261c34)
      for (const s of [-1, 1]) {
        for (let j = -2; j <= 2; j++) {
          const hue = rand() > 0.42 ? 0xff913c : 0x88535a
          p.box(
            [x + span * j * 0.303, y - 1.38, z + s * span * 0.71],
            [span * 0.219, 1.08, 0.053],
            hue,
            1,
          )
        }
      }
      roof(p, x, y, z, span, span * 0.9, 1.18, false)
    }
  }
  p.mesh(parent)
}

export function shopHouse(parent, x, z, yaw, i) {
  const root = group(parent, x, 0, z, yaw)
  const p = new Paint(),
    lights = []
  const w = 2.24,
    h = i % 2 ? 6.59 : 6.94
  p.box([0, h / 2, -2.73], [4.49, h, 3.16], black)
  p.box([0, 2.31, -1.12], [4.44, 4.42, 0.16], wood)
  p.box([0, 3.43, -1.14], [4.51, 0.29, 4.26], black)
  p.box([0, 3.53, -1.03], [4.58, 0.094, 4.42], lacquer)
  for (const s of [-1, 1]) {
    for (const v of [-0.91, 0.45]) {
      const a = s * 2.09
      p.stroke(
        [
          [a, 0.05, v],
          [a, 3.4, v],
        ],
        0.105,
        lacquer,
        9,
      )
      p.box([a, 0.182, v], [0.323, 0.35, 0.323], 0x504657)
      for (const y of [0.48, 2.78, 3.07])
        p.stroke(
          [
            [a, y, v],
            [a, y + 0.071, v],
          ],
          0.118,
          brass,
          10,
        )
    }
    p.box([s * 1.99, 4.95, 0.64], [0.162, 3.24, 0.171], lacquer)
    p.box([s * 2.023, 5.91, 0.64], [0.52, 0.16, 0.327], jade)
    paper(p, lights, s * 1.572, h - 1.019, 0.91, 0.223, i % 2 ? red : amber, 1.3)
    p.stroke(
      [
        [s * 1.572, h - 0.46, 0.91],
        [s * 1.572, h - 0.94, 0.91],
      ],
      0.012,
      brass,
    )
  }
  for (let j = -1; j <= 1; j++) {
    const a = j * 1.34
    for (const level of [0, 1]) {
      const v = level ? -0.68 : -0.934,
        y = level ? 4.75 : 1.703
      const hue = level ? (i % 3 === 0 ? 0xfaa448 : 0xc95932) : i % 2 ? 0xa94c33 : 0x884242
      p.box([a, y, v], [1.284, 1.64, 0.12], hue, 1)
      for (let b = -3; b <= 3; b++)
        p.box([a + b * 0.2, y, v + 0.08], [b % 3 ? 0.029 : 0.059, 1.821, 0.065], black)
      for (const b of [-0.82, -0.52, 0.52, 0.82])
        p.box([a, y + b, v + 0.081], [1.39, 0.05, 0.065], black)
      for (const b of [-0.676, 0.676]) p.box([a + b, y, v + 0.066], [0.091, 2.12, 0.103], wood)
    }
  }
  for (let a = -2.1; a < 2.1; a += 0.245) {
    p.box([a, 3.277, 0.51], [0.094, 0.181, 1.53], lacquer)
    p.box([a, 3.255, 1.28], [0.108, 0.101, 0.053], brass)
  }
  railing(p, 0, 3.59, 1.02, w * 2)
  roof(p, 0, h, -1.28, 2.55, 2.69, 1.48)
  p.mesh(root)
  halos(root, lights)
  return root
}
