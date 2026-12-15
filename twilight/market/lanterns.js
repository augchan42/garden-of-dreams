import * as T from 'three'
import { Paint, group, halos, shadow, tau } from './art.js'
import { tint } from '../paint.js'
import { selection, stalls } from './trades.js'

export const red = 0xff4e21,
  amber = 0xffba44,
  aqua = 0x57ddce
const brass = 0xd6913f,
  rim = 0x59212d

export function paper(p, lights, x, y, z, r, hue = red, long = 1) {
  const h = r * 1.18 * long
  const profile = []
  const colors = []
  for (let j = 0; j <= 10; j++) {
    const a = (j / 10 - 0.5) * 2.15
    const w = r * Math.cos(a)
    const v = h * Math.sin(a)
    profile.push([v, w], [v + 0.039 * h, w + 0.002])
    colors.push(tint(hue, 0.76), tint(hue, 1 + 0.28 * Math.cos(a)))
  }
  p.pot([x, y, z], profile, (j) => colors[j], 12, 1)
  for (const s of [-1, 1]) {
    p.box([x, y + s * h * 0.94, z], [r * 0.87, r * 0.163, r * 0.87], rim)
    p.box([x, y + s * h * 0.871, z], [r * 0.92, r * 0.043, r * 0.91], brass)
  }
  p.stroke(
    [
      [x, y - h, z, r * 0.076],
      [x, y - h - r * 0.16, z, r * 0.058],
      [x, y - h - r * 0.29, z, r * 0.135],
      [x + r * 0.08, y - h - r * 0.79, z, r * 0.204],
    ],
    0,
    0xdd4428,
    6,
  )
  p.oval([x, y - h - r * 0.2, z], [r * 0.119, r * 0.119, r * 0.117], 0xffc75c, 0, 1, 7)
  if (lights) lights.push([x, y, z, r * 9, tint(hue, 0.66)])
}

export function garland(parent, z, height, sag, number, offset, colors) {
  const root = group(parent, 0, height, z)
  const p = new Paint(),
    lights = [],
    cord = []
  for (let i = 0; i <= number + 1; i++) {
    const u = (i / (number + 1) - 0.5) * 2
    const x = u * 3.27,
      y = -sag * (1 - u * u),
      v = u * offset
    cord.push([x, y, v])
    if (!i || i > number) continue
    const r = i % 3 === 2 ? 0.217 : 0.161
    p.stroke(
      [
        [x, y, v],
        [x, y - 0.31, v],
      ],
      0.009,
      brass,
      4,
    )
    paper(p, lights, x, y - 0.2 - r, v, r, colors[(i - 1) % colors.length], i % 3 === 2 ? 1 : 0.85)
  }
  p.stroke(cord, 0.021, 0x542e33, 5)
  p.mesh(root)
  halos(root, lights)
  return root
}

export function lampFriend(parent) {
  const root = group(parent)
  const p = new Paint(),
    lights = []
  paper(p, lights, 0, 0.502, 0, 0.222, 0xff983e, 0.87)
  p.stroke(
    [
      [-0.075, 0.728, 0],
      [-0.073, 0.816, 0],
      [0, 0.873, 0],
      [0.072, 0.813, 0],
      [0.075, 0.728, 0],
    ],
    0.013,
    brass,
  )
  const legs = []
  for (const s of [-1, 1]) {
    p.oval([s * 0.082, 0.508, 0.213], [0.021, 0.034, 0.011], 0x391325, 0, 2, 10)
    p.oval([s * 0.124, 0.472, 0.192], [0.032, 0.014, 0.011], 0xe2332d, 0, 2, 9)
    const leg = group(root, s * 0.071, 0.288, 0)
    const foot = new Paint()
    foot.stroke(
      [
        [0, 0, 0],
        [0, -0.122, 0.019],
        [0, -0.221, 0],
      ],
      0.018,
      0x4e2229,
    )
    foot.oval([s * 0.015, -0.222, 0.032], [0.067, 0.043, 0.105], 0x95232c, 0, 0, 9)
    foot.oval([s * 0.015, -0.249, 0.035], [0.068, 0.023, 0.107], 0xf6b966, 0, 0, 9)
    foot.mesh(leg)
    legs.push(leg)
  }
  p.stroke(
    [
      [-0.034, 0.466, 0.224],
      [-0.012, 0.448, 0.227],
      [0.012, 0.448, 0.227],
      [0.034, 0.466, 0.224],
    ],
    0.006,
    0x441823,
    6,
    2,
  )
  p.mesh(root)
  lights[0][4] = [0.31, 0.074, 0.009]
  halos(root, lights)
  const shades = shadow(parent, 0, 0.016, 0, 0.88, 0.71)
  // A different jewel for every offer. They stay on the lantern until a swap.
  const jewels = stalls.map(({ offers }, i) =>
    offers.map(({ hue }) => {
      const gem = new Paint()
      const x = (i - 1) * 0.094
      gem.oval([x, 0.682, 0.147], [0.044, 0.051, 0.034], brass, 0, 0, 9)
      gem.oval([x, 0.682, 0.171], [0.034, 0.041, 0.025], hue, 0, 1, 10)
      return gem.mesh(root)
    }),
  )
  function update(t, choices, pace, land) {
    const picked = selection(choices)
    for (const [i, pair] of jewels.entries())
      for (const [j, gem] of pair.entries()) gem.visible = picked[i] === stalls[i].offers[j]
    const step = Math.sin(t * 13)
    const grow = T.MathUtils.smoothstep(t, 0.69, 1.71)
    for (const leg of legs) leg.scale.y = 0.02 + 0.98 * grow
    legs[0].rotation.x = step * pace * 0.79
    legs[1].rotation.x = -legs[0].rotation.x
    root.rotation.z = 0.065 * Math.sin(t * 3) + 0.083 * step * pace
    shades.position.set(root.position.x, 0.013, root.position.z)
    shades.visible = land
  }
  return { root, update }
}

// Build the lanterns that float up past the terrace after tea. Children are
// cloned from the same geometry so another visit doesn't allocate new meshes.
export function releaseLights(scene, rand) {
  const proto = new T.Group()
  const p = new Paint(),
    lights = []
  paper(p, lights, 0, 0, 0, 0.195, amber, 0.96)
  p.mesh(proto)
  halos(proto, lights)
  const fleet = []
  for (let i = 0; i < 54; i++) {
    const lamp = proto.clone()
    scene.add(lamp)
    const a = tau * rand()
    fleet.push({
      lamp,
      x: Math.cos(a) * (3 + rand() * 17),
      z: -10 + Math.sin(a) * 8 + rand() * 11,
      delay: rand() * 5.8,
      speed: 1.33 + rand() * 1.7,
    })
  }
  return (age) => {
    for (const { lamp, x, z, delay, speed } of fleet) {
      const t = age - delay
      lamp.visible = t > 0 && t < 24
      if (!lamp.visible) continue
      lamp.position.set(x + 0.41 * Math.sin(t * 0.69 + x), 2 + t * speed, z + Math.sin(t * 0.54 + x))
      lamp.rotation.z = 0.18 * Math.sin(x + t)
      lamp.scale.setScalar(Math.min(1, t * 0.74, (24 - t) * 0.32))
    }
  }
}
