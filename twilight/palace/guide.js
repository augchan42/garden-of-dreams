import * as T from 'three'
import { group, halos, shadow, tau, talkingMouth } from '../carving.js'
import { Jade } from './depths.js'
import { tint } from '../paint.js'
const { sin, cos, PI } = Math
const { smoothstep } = T.MathUtils
const gold = 0xffca63,
  pearl = 0xffffda
export const clam = [-3.48, 1.095, 9.212]
function valve(parent, side) {
  const p = new Jade()
  // Shells share a hinge. Their ribs fan out from it, increasing in
  // depth towards the scalloped ivory lip.
  function point(i, t) {
    const a = i * 2.465 - 1.2325
    const u = sin(a),
      v = cos(a)
    const r = t * (1.4 + 0.51 * v + 0.056 * cos(24 * a))
    const rib = 0.027 * (0.5 + 0.5 * cos(24 * a))
    const depth = 0.805 * t ** 0.737 * (1 - t) ** 0.418 * (1 - 0.39 * u * u) + rib * t
    return [r * u * 0.875, side * depth, r * v]
  }
  let last
  const goldLine = []
  for (let i = 0; i <= 76; i++) {
    const path = Array.from({ length: 10 }, (_, j) => point(i / 76, j / 9))
    const rib = cos(((i / 76) * 2.465 - 1.2325) * 24)
    if (last)
      for (let j = 0; j < 9; j++) {
        const col = [
          0x8b5681, 0xc27999, 0xed9aae, 0xffbda8, 0xfab692, 0xffb69c, 0xf9b79e, 0xffc8c2, 0xffdcab,
        ][j]
        p.face(last[j], last[j + 1], path[j + 1], path[j], tint(col, 1 + 0.095 * rib))
      }
    if (i % 8 === 6) p.stroke(path, 0.022, 0xffdb91, 5, 3)
    if (i % 4 === 0) p.oval(path[9], [0.057, 0.046, 0.053], pearl, 0, 1, 8)
    goldLine.push(path[9])
    last = path
  }
  p.stroke(goldLine, 0.036, gold, 6, 3)
  const model = p.mesh(parent)
  model.position.z = -0.94
  return model
}
function jelly(parent, c, hero = false) {
  const root = group(parent)
  const cap = group(root)
  const p = new Jade()
  const n = hero ? 48 : 28
  p.surface(
    12,
    n,
    (j, a) => {
      const t = (j * PI) / 22
      const r = (0.534 + 0.019 * sin(8 * a)) * cos(t)
      return [r * sin(a), 0.491 * sin(t) + 0.067 * cos(a * 8) * cos(t) ** 6, r * cos(a)]
    },
    (j, i) => tint(j > 9 ? 0xffe1b9 : c, 0.95 + (0.151 * j) / 11 + 0.045 * cos((i * 8 * tau) / n)),
    1,
  )
  p.oval([0, 0.031, 0], [0.455, 0.135, 0.456], 0xffb889, 0, 1, 18)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    const line = Array.from({ length: 9 }, (_, j) => {
      const t = (j * PI) / 16
      const r = 0.542 * cos(t)
      return [r * sin(a), 0.493 * sin(t) + 0.073 * cos(t) ** 6, r * cos(a), 0.011 + 0.01 * cos(t)]
    })
    p.stroke(hero && i === 0 ? line.slice(4) : line, 0.013, hero ? gold : pearl, 5, 1)
    p.oval([0.51 * sin(a), 0.057, 0.51 * cos(a)], [0.031, 0.049, 0.031], pearl, 0, 1, 7)
  }
  const rim = Array.from({ length: 65 }, (_, i) => [
    0.536 * sin((i * tau) / 64),
    0.067 * cos((i * PI) / 4),
    0.536 * cos((i * tau) / 64),
  ])
  p.stroke(rim, 0.026, pearl, 6, 1)
  if (hero) {
    // The conductor borrows the pearl's gold cap.
    p.pot(
      [0, 0.443, 0],
      [
        [0, 0.111],
        [0.094, 0.184],
        [0.132, 0.137],
        [0.161, 0.065],
      ],
      gold,
      16,
      3,
    )
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      p.oval([0.124 * sin(a), 0.56, 0.124 * cos(a)], [0.043, 0.09, 0.049], gold)
    }
    p.oval([0, 0.634, 0], [0.099, 0.099, 0.099], 0x77fff1, 0, 1)
    for (const s of [-1, 1]) {
      p.oval([s * 0.176, 0.179, 0.487], [0.046, 0.064, 0.026], 0x411437, 0, 2)
      p.oval([s * 0.164, 0.202, 0.511], [0.014, 0.016, 0.01], pearl, 0, 1, 7)
      p.oval([s * 0.261, 0.109, 0.462], [0.055, 0.027, 0.018], 0xe44d62, 0, 2, 10)
    }
    p.stroke(
      [
        [-0.064, 0.146, 0.529],
        [-0.028, 0.123, 0.535],
        [0.012, 0.119, 0.536],
        [0.045, 0.127, 0.535],
        [0.068, 0.146, 0.529],
      ],
      0.011,
      0x7e253e,
      6,
      2,
    )
  }
  p.mesh(cap)
  const mouth = hero ? talkingMouth(cap, new Jade(), 0.122, 0.54, 0.852) : null
  const tails = new Jade()
  for (let i = 0; i < 11; i++) {
    const a = (i * tau) / 11
    const l = 0.74 + 0.286 * sin(i * 4.91)
    const pts = Array.from({ length: 11 }, (_, j) => {
      const y = (l * j) / 10,
        r = 0.329 + 0.049 * sin(7 * y + 3 * i)
      return [r * sin(a) + 0.062 * sin(9 * y + 3 * i), 0.068 - y, r * cos(a), 0.044 * (1 - j / 14)]
    })
    tails.stroke(pts, 0.031, i % 2 ? c : 0xffddae, 5, 1)
    tails.oval(pts.at(-1), [0.031, 0.046, 0.031], pearl, 0, 1, 7)
  }
  const fringe = tails.mesh(root)
  halos(root, [[0, 0.148, 0, 2.09, hero ? 0x7a3720 : 0x641635]])
  function pump(t, voice = 0) {
    mouth?.(voice)
    const u = 0.5 + 0.5 * sin(3.76 * t)
    cap.scale.set(0.859 + 0.141 * u, 1.123 - 0.152 * u, 0.859 + 0.141 * u)
    fringe.scale.y = 1.11 - 0.215 * u
    fringe.rotation.z = sin(t * 2.16) * 0.19
    fringe.rotation.x = cos(t * 1.67) * 0.147
  }
  return { root, pump }
}

// A guest from the feast waits on the pond after the visitor returns.
export function gardenGuest(scene) {
  const { root, pump } = jelly(scene, 0xff6355, true)
  root.scale.setScalar(0.79)
  return (t, x, z) => {
    root.position.set(
      2.361 + 0.731 * sin(0.678 * t),
      1.968 + 0.262 * sin(2.17 * t),
      2.183 + 0.64 * cos(0.49 * t),
    )
    root.rotation.y = Math.atan2(x - root.position.x, z - root.position.z)
    root.rotation.z = 0.164 * sin(t * 2.13)
    pump(t)
  }
}
export function lanterns(scene, rand) {
  const hinge = group(scene, ...clam, 1.289)
  const foot = new Jade()
  foot.pot(
    [0, 0, 0],
    [
      [-3.3, 0.67],
      [-1.38, 1.18],
      [-0.93, 1.264],
      [-0.777, 0.713],
      [-0.489, 0.547],
      [-0.379, 0.959],
      [-0.235, 0.55],
      [-0.17, 0],
    ],
    0x337193,
    16,
  )
  for (const [h, r] of [
    [-0.924, 1.248],
    [-0.79, 0.778],
    [-0.42, 0.846],
  ])
    foot.rim([0, h, 0], r, 0.044, gold)
  foot.mesh(hinge)
  const lower = valve(hinge, -1),
    lid = valve(hinge, 1)
  lower.rotation.x = 0.124
  const tuft = new Jade()
  tuft.oval([0, -0.161, 0.05], [0.832, 0.22, 0.72], 0xbc5483)
  const pearls = []
  for (let i = 0; i < 22; i++) {
    const a = (i * tau) / 22
    tuft.oval(
      [0.825 * cos(a), -0.011, 0.073 + 0.659 * sin(a)],
      [0.066, 0.061, 0.066],
      pearl,
      0,
      1,
      8,
    )
    if (i % 3 === 0) pearls.push([0.792 * cos(a), 0.132, 0.073 + 0.646 * sin(a), 0.85, 0x611b0c])
  }
  tuft.mesh(hinge)
  halos(hinge, pearls)
  shadow(hinge, 0, -0.026, 0.08, 1.29, 1.12)
  const hero = jelly(scene, 0xff6355, true)
  const start = new T.Vector3(...clam)
  const lanterns = []
  for (let j = 0; j < 3; j++) {
    const { root } = jelly(scene, [0xff886f, 0xb995f6, 0x69dfec][j])
    for (let i = 0; i < 7; i++) {
      const model = i ? root.clone() : root
      if (i) scene.add(model)
      const a = rand() * tau,
        r = i < 3 ? 7.45 + rand() * 3.7 : 13 + rand() * 7
      const x = i < 3 ? ((i + j) % 2 ? 1 : -1) * (4.04 + rand() * 2.33) : r * cos(a)
      const z = i < 3 ? -3.94 + i * 5.183 + rand() * 2.33 : r * sin(a)
      const h = i < 3 ? 2.26 + j * 1.877 : 6 + rand() * 13
      const scale = 0.48 + 0.55 * rand()
      lanterns.push({ model, x, z, h, a, scale })
    }
  }
  return (t, { open = 0, guide, focus, speaking }) => {
    lid.rotation.x = -0.166 - 1.048 * open + 0.029 * sin(1.7 * t) * (1 - open)
    const g = hero.root
    g.visible = open > 0.1
    if (g.visible) {
      g.position.copy(start)
      g.position.y += 0.28 + 0.649 * open + 0.119 * sin(t * 3.14)
      g.position.x += 0.318 * open
      g.rotation.y = 1.294
      const u = smoothstep(open, 0.16, 0.95)
      g.scale.setScalar(0.21 + 0.581 * u)
      if (guide?.isVector3) {
        g.position.copy(guide)
        g.position.y += 0.11 * sin(t * 3.55)
        g.scale.setScalar(0.526)
        g.rotation.y = focus ?? 0
      }
      g.rotation.z = 0.101 * sin(1.12 * t)
      hero.pump(t, speaking('jelly'))
    }
    for (const { model, x, z, h, a, scale } of lanterns) {
      const u = 0.5 + 0.5 * sin(2.96 * t + a * 7)
      model.position.set(
        x + 0.521 * cos(t * 0.41 + a),
        h + 0.392 * sin(0.834 * t + a) + 0.077 * u,
        z + 0.738 * sin(t * 0.314 + a),
      )
      model.rotation.z = 0.12 * cos(0.94 * t + a)
      model.scale.set(
        scale * (0.864 + 0.17 * u),
        scale * (1.119 - 0.163 * u),
        scale * (0.864 + 0.17 * u),
      )
    }
  }
}
